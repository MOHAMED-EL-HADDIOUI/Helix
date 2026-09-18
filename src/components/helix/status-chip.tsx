import { Badge } from "@/components/ui/badge";
import type { AgentStatus, MissionStatus, StepKind, StepStatus } from "@/lib/helix/types";

export function MissionStatusChip({ status }: { status: MissionStatus }) {
  if (status === "running") return <Badge tone="live">Live</Badge>;
  if (status === "paused") return <Badge tone="warn">Needs you</Badge>;
  if (status === "complete") return <Badge tone="live">Complete</Badge>;
  if (status === "failed") return <Badge tone="danger">Failed</Badge>;
  if (status === "planning") return <Badge>Planning</Badge>;
  return <Badge>Ready</Badge>;
}

export function AgentStatusChip({ status }: { status: AgentStatus }) {
  if (status === "working") return <Badge tone="live">Working</Badge>;
  if (status === "waiting") return <Badge tone="warn">Waiting</Badge>;
  if (status === "done") return <Badge tone="live">Done</Badge>;
  if (status === "failed") return <Badge tone="danger">Failed</Badge>;
  if (status === "blocked") return <Badge tone="warn">Blocked</Badge>;
  if (status === "queued") return <Badge>Queued</Badge>;
  return <Badge>Idle</Badge>;
}

export function kindLabel(kind: StepKind): string {
  if (kind === "tool") return "Tool";
  if (kind === "checkpoint") return "Checkpoint";
  if (kind === "heal") return "Heal";
  if (kind === "alert") return "Risk";
  return "Work";
}

export function stepTone(status: StepStatus, kind: StepKind) {
  if (status === "waiting" || kind === "checkpoint") return "warn" as const;
  if (kind === "alert") return "warn" as const;
  if (kind === "heal" || status === "done") return "live" as const;
  if (status === "failed") return "danger" as const;
  return "default" as const;
}
