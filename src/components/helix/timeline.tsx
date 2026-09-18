import { AlertTriangle, Check, LoaderCircle, ShieldAlert, Wrench, Pause } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { kindLabel, stepTone } from "@/components/helix/status-chip";
import type { Agent, Step } from "@/lib/helix/types";
import { cn } from "@/lib/utils";

function StepIcon({ step }: { step: Step }) {
  const cls = "size-3.5";
  if (step.status === "running") return <LoaderCircle className={cn(cls, "animate-spin")} />;
  if (step.status === "done") return <Check className={cls} />;
  if (step.status === "waiting") return <Pause className={cls} />;
  if (step.kind === "alert") return <AlertTriangle className={cls} />;
  if (step.kind === "heal") return <Wrench className={cls} />;
  if (step.kind === "checkpoint") return <ShieldAlert className={cls} />;
  return <span className="block size-1.5 rounded-full bg-muted-foreground" />;
}

export function Timeline({
  steps,
  agents,
  activeId,
}: {
  steps: Step[];
  agents: Agent[];
  activeId?: string;
}) {
  const byId = new Map(agents.map((a) => [a.id, a]));

  return (
    <ol className="relative space-y-3">
      {steps.map((step, i) => {
        const agent = byId.get(step.agentId);
        const open =
          step.status === "running" ||
          step.status === "waiting" ||
          step.status === "done" ||
          step.id === activeId;
        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex w-6 shrink-0 flex-col items-center">
              <div
                className={cn(
                  "flex size-6 items-center justify-center rounded-full bg-secondary text-muted-foreground",
                  step.status === "running" && "text-foreground",
                  step.status === "waiting" && "bg-warn-dim text-warn",
                  step.status === "done" && "bg-ok-dim text-ok",
                )}
              >
                <StepIcon step={step} />
              </div>
              {i < steps.length - 1 && <div className="mt-1 w-px flex-1 bg-border" />}
            </div>
            <article
              className={cn(
                "mb-1 min-w-0 flex-1 rounded-lg bg-card p-3 shadow-[var(--shadow-border)]",
                step.status === "running" && "shadow-[0_0_0_1px_rgb(244_244_245_/_0.2)]",
                step.status === "waiting" && "bg-warn-dim/40",
              )}
            >
              <header className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-medium">{step.title}</h3>
                <Badge tone={stepTone(step.status, step.kind)}>{kindLabel(step.kind)}</Badge>
                <span className="ml-auto text-xs text-muted-foreground">
                  {agent?.name ?? "Operator"}
                </span>
              </header>
              <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
              {step.tool && (step.status === "running" || step.status === "done") && (
                <p className="mt-2 font-mono text-[11px] text-steel">
                  {step.tool.name}
                  <span className="text-muted-foreground"> → </span>
                  {step.tool.target}
                </p>
              )}
              {open && step.output && step.status !== "pending" && (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {step.output}
                </p>
              )}
            </article>
          </li>
        );
      })}
    </ol>
  );
}
