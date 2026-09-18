import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { rebriefMission } from "@/lib/helix/plan";
import { useHelix } from "@/lib/helix/store";
import type { Mission, Step } from "@/lib/helix/types";

export function CheckpointDialog({
  mission,
  step,
  onClose,
}: {
  mission: Mission;
  step: Step;
  onClose: () => void;
}) {
  const decide = useHelix((s) => s.decide);
  const brandVoice = useHelix((s) => s.brandVoice);
  const [note, setNote] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const checkpoint = step.checkpoint;

  if (!checkpoint) return null;

  async function onOption(option: string) {
    decide(mission.id, step.id, option);
    onClose();
  }

  async function onRedirect() {
    const trimmed = note.trim();
    if (trimmed.length < 4) {
      toast("Write the redirect.");
      return;
    }
    setRedirecting(true);
    try {
      const remaining = mission.steps
        .filter((s) => s.status === "pending")
        .map((s) => s.title);
      const result = await rebriefMission({
        data: {
          goal: mission.goal,
          brandVoice,
          decision: "Redirect",
          note: trimmed,
          remainingTitles: remaining,
        },
      });
      decide(mission.id, step.id, "Redirect", result.note);
      onClose();
    } catch {
      decide(mission.id, step.id, "Redirect", trimmed);
      onClose();
    } finally {
      setRedirecting(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Human checkpoint</DialogTitle>
          <DialogDescription>{checkpoint.question}</DialogDescription>
        </DialogHeader>
        {checkpoint.context && (
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            {checkpoint.context}
          </p>
        )}
        <div className="flex flex-col gap-2">
          {checkpoint.options.map((option) => (
            <Button
              key={option}
              variant="secondary"
              className="h-auto min-h-11 justify-start whitespace-normal py-2 text-left"
              onClick={() => void onOption(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          <label htmlFor="redirect" className="text-xs text-muted-foreground">
            Or redirect the swarm
          </label>
          <Textarea
            id="redirect"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tell the remaining operators what to change."
            className="min-h-24"
          />
          <Button
            variant="outline"
            className="w-full"
            disabled={redirecting}
            onClick={() => void onRedirect()}
          >
            {redirecting ? "Rebriefing" : "Send redirect"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
