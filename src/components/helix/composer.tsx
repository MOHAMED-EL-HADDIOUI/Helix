import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { assembleMission } from "@/lib/helix/assemble";
import { PLAYBOOKS, playbookById } from "@/lib/helix/playbooks";
import { planMission } from "@/lib/helix/plan";
import { useHelix } from "@/lib/helix/store";
import { cn } from "@/lib/utils";

export function Composer() {
  const navigate = useNavigate();
  const budgetLimit = useHelix((s) => s.budgetLimit);
  const brandVoice = useHelix((s) => s.brandVoice);
  const addMission = useHelix((s) => s.addMission);
  const start = useHelix((s) => s.start);

  const [playbookId, setPlaybookId] = useState("campaign");
  const [goal, setGoal] = useState(
    PLAYBOOKS.find((p) => p.id === "campaign")?.defaultGoal ?? "",
  );
  const [budget, setBudget] = useState(String(budgetLimit));
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<"idle" | "planning" | "locking">("idle");

  const selected = useMemo(() => playbookById(playbookId), [playbookId]);

  function applyPlaybook(id: string) {
    const pb = playbookById(id);
    setPlaybookId(id);
    if (pb) {
      setGoal(pb.defaultGoal);
      setBudget(String(pb.defaultBudget));
    }
  }

  async function deploy() {
    const trimmed = goal.trim();
    if (trimmed.length < 8) {
      toast("Write a brief first.");
      return;
    }
    const limit = Math.max(500, Number(budget) || budgetLimit);
    setBusy(true);
    setPhase("planning");
    try {
      const result = await planMission({
        data: {
          goal: trimmed,
          playbookId,
          budgetLimit: limit,
          brandVoice,
        },
      });
      setPhase("locking");
      const mission = assembleMission(result.plan, {
        goal: trimmed,
        playbookId,
        budgetLimit: limit,
        brandVoice,
      });
      addMission(mission);
      start(mission.id);
      await navigate({ to: "/missions/$id", params: { id: mission.id } });
    } catch {
      toast("The swarm could not assemble. Try again.");
      setPhase("idle");
    } finally {
      setBusy(false);
    }
  }

  const planning = busy || phase !== "idle";

  return (
    <section className="rounded-xl bg-card p-3 shadow-[var(--shadow-border)] sm:p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {PLAYBOOKS.map((pb) => {
          const on = pb.id === playbookId;
          return (
            <button
              key={pb.id}
              type="button"
              onClick={() => applyPlaybook(pb.id)}
              className={cn(
                "h-9 rounded-full px-3 text-xs transition-[background-color,color] duration-150",
                on
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground",
              )}
            >
              {pb.name}
            </button>
          );
        })}
      </div>

      <label className="sr-only" htmlFor="brief">
        Mission brief
      </label>
      <Textarea
        id="brief"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        disabled={planning}
        className="min-h-36 bg-background/60 font-sans text-base leading-relaxed"
        placeholder="Describe the business goal. The swarm will plan, execute, and pause when it needs you."
      />

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="budget" className="mb-1.5 block text-xs text-muted-foreground">
            Budget cap
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
              $
            </span>
            <Input
              id="budget"
              inputMode="numeric"
              value={budget}
              onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
              disabled={planning}
              className="tabular pl-7"
            />
          </div>
        </div>
        <p className="flex-1 text-xs leading-relaxed text-muted-foreground sm:pb-2">
          {selected?.hint ?? "Custom operation. Helix will pick operators from the standing roster."}
        </p>
        <Button onClick={() => void deploy()} disabled={planning} className="w-full sm:w-auto">
          {planning ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              {phase === "locking" ? "Locking swarm" : "Planning"}
            </>
          ) : (
            <>
              Deploy swarm
              <ArrowUpRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
