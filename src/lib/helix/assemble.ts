import { uid } from "./ids";
import { memberByRole } from "./roster";
import { AGENT_ROLES, type Agent, type AgentRole, type HelixPlan, type Mission, type Risk, type Step } from "./types";

function isRole(value: string): value is AgentRole {
  return (AGENT_ROLES as readonly string[]).includes(value);
}

export function assembleMission(
  plan: HelixPlan,
  input: {
    goal: string;
    playbookId: string;
    budgetLimit: number;
    brandVoice: string;
  },
): Mission {
  const now = Date.now();
  const agents: Agent[] = [];
  const seen = new Set<AgentRole>();

  for (const listed of plan.agents) {
    const role = isRole(listed.role) ? listed.role : null;
    if (!role || seen.has(role)) continue;
    seen.add(role);
    const member = memberByRole(role);
    agents.push({
      id: uid("ag"),
      role,
      name: listed.name?.trim() || member.name,
      specialty: listed.specialty?.trim() || member.specialty,
      status: "queued",
    });
  }

  for (const step of plan.steps) {
    if (!isRole(step.agentRole) || seen.has(step.agentRole)) continue;
    seen.add(step.agentRole);
    const member = memberByRole(step.agentRole);
    agents.push({
      id: uid("ag"),
      role: step.agentRole,
      name: member.name,
      specialty: member.specialty,
      status: "queued",
    });
  }

  if (agents.length === 0) {
    const member = memberByRole("planner");
    agents.push({
      id: uid("ag"),
      role: "planner",
      name: member.name,
      specialty: member.specialty,
      status: "queued",
    });
  }

  const byRole = new Map(agents.map((a) => [a.role, a]));

  const risks: Risk[] = (plan.risks ?? []).map((r) => ({
    id: uid("rk"),
    level: r.level === "high" || r.level === "low" ? r.level : "medium",
    title: r.title,
    detail: r.detail,
    status: "watching",
  }));

  const steps: Step[] = plan.steps
    .map((raw) => {
      const role = isRole(raw.agentRole) ? raw.agentRole : "planner";
      const agent = byRole.get(role) ?? agents[0]!;
      const kind = raw.kind ?? "work";
      const matchedRisk = raw.riskTitle
        ? risks.find((r) => r.title === raw.riskTitle)
        : undefined;
      const durationMs =
        kind === "checkpoint" ? 400 : kind === "heal" ? 1400 : kind === "tool" ? 1200 : 900;
      const step: Step = {
        id: uid("st"),
        agentId: agent.id,
        title: raw.title || "Work",
        detail: raw.detail || "",
        kind,
        status: "pending",
        output: raw.output,
        tool: raw.tool,
        spend: typeof raw.spend === "number" ? Math.max(0, raw.spend) : undefined,
        durationMs,
        riskId: matchedRisk?.id,
      };
      if (kind === "checkpoint") {
        const options =
          raw.checkpoint?.options?.filter(Boolean).slice(0, 4) ??
          ["Approve", "Redirect", "Hold"];
        step.checkpoint = {
          question: raw.checkpoint?.question || raw.title || "Approve this step?",
          context: raw.checkpoint?.context || raw.detail || "",
          options: options.length > 0 ? options : ["Approve"],
        };
      }
      return step;
    })
    .slice(0, 16);

  const brandNotes = [
    ...(plan.brandNotes ?? []),
    input.brandVoice,
  ].filter((n, i, arr) => n.trim() && arr.indexOf(n) === i);

  return {
    id: uid("ms"),
    title: plan.title?.trim() || "Untitled mission",
    goal: input.goal,
    summary: plan.summary?.trim() || input.goal,
    playbookId: input.playbookId,
    status: "ready",
    createdAt: now,
    updatedAt: now,
    budget: {
      limit: plan.budgetLimit && plan.budgetLimit > 0 ? plan.budgetLimit : input.budgetLimit,
      spent: 0,
      currency: "USD",
    },
    brand: { score: 96, notes: brandNotes.slice(0, 4) },
    agents,
    steps,
    risks,
    log: [
      {
        id: uid("lg"),
        at: now,
        text: "Swarm assembled. Waiting for deploy.",
      },
    ],
  };
}
