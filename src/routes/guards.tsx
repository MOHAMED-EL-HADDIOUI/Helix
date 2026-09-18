import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useHelix } from "@/lib/helix/store";
import type { RiskTolerance } from "@/lib/helix/types";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const TOLERANCE: { id: RiskTolerance; label: string; copy: string }[] = [
  {
    id: "tight",
    label: "Tight",
    copy: "Pause on medium risks. Paid cannot exceed 20%.",
  },
  {
    id: "balanced",
    label: "Balanced",
    copy: "Pause on high risks. Heal the rest.",
  },
  {
    id: "open",
    label: "Open",
    copy: "Warn, do not pause, unless spend would breach the cap.",
  },
];

export const Route = createFileRoute("/guards")({ component: GuardsPage });

function GuardsPage() {
  const budgetLimit = useHelix((s) => s.budgetLimit);
  const brandVoice = useHelix((s) => s.brandVoice);
  const riskTolerance = useHelix((s) => s.riskTolerance);
  const setGuards = useHelix((s) => s.setGuards);
  const [budget, setBudget] = useState(String(budgetLimit));
  const [voice, setVoice] = useState(brandVoice);
  const [tolerance, setTolerance] = useState<RiskTolerance>(riskTolerance);

  useEffect(() => {
    setBudget(String(budgetLimit));
    setVoice(brandVoice);
    setTolerance(riskTolerance);
  }, [budgetLimit, brandVoice, riskTolerance]);

  function save() {
    const limit = Math.max(500, Number(budget) || 25000);
    setGuards({
      budgetLimit: limit,
      brandVoice: voice.trim() || brandVoice,
      riskTolerance: tolerance,
    });
    toast("Guards updated. New missions will inherit them.");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-8">
        <p className="text-xs tracking-[0.18em] text-steel uppercase">Policy</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Guards</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The swarm may operate, not overspend, and not go off-voice. These defaults ride with
          every new brief.
        </p>
      </header>

      <div className="space-y-6 rounded-xl bg-card p-5 shadow-[var(--shadow-border)] sm:p-6">
        <div>
          <label htmlFor="cap" className="text-sm font-medium">
            Default budget cap
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Paid channels cannot steal from this number. A heal reserve is held automatically.
          </p>
          <div className="relative mt-3">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
              $
            </span>
            <Input
              id="cap"
              inputMode="numeric"
              value={budget}
              onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
              className="tabular pl-7"
            />
          </div>
        </div>

        <div>
          <label htmlFor="voice" className="text-sm font-medium">
            Brand voice
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Ives enforces this on every public artifact. Forbidden phrases belong here.
          </p>
          <Textarea
            id="voice"
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            className="mt-3 min-h-28"
          />
        </div>

        <div>
          <p className="text-sm font-medium">Risk tolerance</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Kite still reports every risk. This only changes when the swarm must stop.
          </p>
          <div className="mt-3 grid gap-2">
            {TOLERANCE.map((item) => {
              const on = item.id === tolerance;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTolerance(item.id)}
                  className={cn(
                    "rounded-lg px-4 py-3 text-left shadow-[var(--shadow-border)] transition-[background-color] duration-150",
                    on ? "bg-secondary" : "bg-background/40 hover:bg-secondary/60",
                  )}
                >
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{item.copy}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Button onClick={save} className="w-full sm:w-auto">
          Save guards
        </Button>
      </div>
    </div>
  );
}
