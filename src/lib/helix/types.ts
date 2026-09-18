export const AGENT_ROLES = [
  "planner",
  "researcher",
  "writer",
  "email",
  "social",
  "ads",
  "analyst",
  "budget",
  "brand",
  "risk",
  "ops",
] as const;

export type AgentRole = (typeof AGENT_ROLES)[number];

export type AgentStatus =
  | "idle"
  | "queued"
  | "working"
  | "waiting"
  | "done"
  | "blocked"
  | "failed";

export type MissionStatus =
  | "planning"
  | "ready"
  | "running"
  | "paused"
  | "complete"
  | "failed";

export type StepKind = "work" | "tool" | "checkpoint" | "heal" | "alert";

export type StepStatus = "pending" | "running" | "waiting" | "done" | "failed";

export type RiskLevel = "low" | "medium" | "high";

export type RiskTolerance = "tight" | "balanced" | "open";

export type ToolCall = {
  name: string;
  target: string;
};

export type Checkpoint = {
  question: string;
  context: string;
  options: string[];
  decision?: string;
  note?: string;
};

export type Agent = {
  id: string;
  role: AgentRole;
  name: string;
  specialty: string;
  status: AgentStatus;
};

export type Risk = {
  id: string;
  level: RiskLevel;
  title: string;
  detail: string;
  status: "watching" | "triggered" | "cleared";
};

export type Step = {
  id: string;
  agentId: string;
  title: string;
  detail: string;
  kind: StepKind;
  status: StepStatus;
  output?: string;
  tool?: ToolCall;
  checkpoint?: Checkpoint;
  spend?: number;
  durationMs: number;
  riskId?: string;
};

export type LogEntry = {
  id: string;
  at: number;
  agentId?: string;
  text: string;
  tone?: "default" | "ok" | "warn" | "danger";
};

export type Mission = {
  id: string;
  title: string;
  goal: string;
  summary: string;
  playbookId: string;
  status: MissionStatus;
  createdAt: number;
  updatedAt: number;
  budget: { limit: number; spent: number; currency: string };
  brand: { score: number; notes: string[] };
  agents: Agent[];
  steps: Step[];
  risks: Risk[];
  log: LogEntry[];
};

export type HelixPlan = {
  title: string;
  summary: string;
  budgetLimit?: number;
  brandNotes?: string[];
  agents: Array<{
    role: AgentRole;
    name?: string;
    specialty?: string;
  }>;
  steps: Array<{
    agentRole: AgentRole;
    title: string;
    detail: string;
    kind: StepKind;
    output?: string;
    tool?: ToolCall;
    checkpoint?: Omit<Checkpoint, "decision" | "note">;
    spend?: number;
    riskTitle?: string;
  }>;
  risks: Array<{
    level: RiskLevel;
    title: string;
    detail: string;
  }>;
};

export type Playbook = {
  id: string;
  name: string;
  brief: string;
  hint: string;
  defaultGoal: string;
  defaultBudget: number;
};
