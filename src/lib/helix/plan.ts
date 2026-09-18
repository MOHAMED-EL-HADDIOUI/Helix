import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fallbackPlan } from "./fallback";
import { playbookById } from "./playbooks";
import { type AgentRole, type HelixPlan, type RiskLevel, type StepKind } from "./types";

const InputSchema = z.object({
  goal: z.string().min(1).max(1200),
  playbookId: z.string().max(40),
  budgetLimit: z.number().min(500).max(1_000_000),
  brandVoice: z.string().min(1).max(400),
});

const RoleSchema = z.enum([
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
]);

function asRole(value: unknown): AgentRole {
  const parsed = RoleSchema.safeParse(value);
  return parsed.success ? parsed.data : "planner";
}

function asKind(value: unknown): StepKind {
  if (value === "tool" || value === "checkpoint" || value === "heal" || value === "alert" || value === "work") {
    return value;
  }
  return "work";
}

function asLevel(value: unknown): RiskLevel {
  if (value === "high" || value === "low" || value === "medium") return value;
  return "medium";
}

function extractJson(text: string): unknown {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence?.[1] ?? text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON object");
  return JSON.parse(raw.slice(start, end + 1));
}

function coercePlan(raw: unknown): HelixPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const agentsIn = Array.isArray(o.agents) ? o.agents : [];
  const stepsIn = Array.isArray(o.steps) ? o.steps : [];
  const risksIn = Array.isArray(o.risks) ? o.risks : [];
  if (stepsIn.length < 4) return null;

  const agents = agentsIn
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const a = item as Record<string, unknown>;
      return {
        role: asRole(a.role),
        name: typeof a.name === "string" ? a.name : undefined,
        specialty: typeof a.specialty === "string" ? a.specialty : undefined,
      };
    })
    .filter((a): a is NonNullable<typeof a> => a !== null)
    .slice(0, 11);

  const steps = stepsIn
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const s = item as Record<string, unknown>;
      const tool =
        s.tool && typeof s.tool === "object"
          ? {
              name: String((s.tool as Record<string, unknown>).name ?? "tool"),
              target: String((s.tool as Record<string, unknown>).target ?? ""),
            }
          : undefined;
      const checkpointRaw =
        s.checkpoint && typeof s.checkpoint === "object"
          ? (s.checkpoint as Record<string, unknown>)
          : undefined;
      const checkpoint = checkpointRaw
        ? {
            question: String(checkpointRaw.question ?? s.title ?? "Approve?"),
            context: String(checkpointRaw.context ?? s.detail ?? ""),
            options: Array.isArray(checkpointRaw.options)
              ? checkpointRaw.options.map((x) => String(x)).filter(Boolean).slice(0, 4)
              : ["Approve", "Hold"],
          }
        : undefined;
      return {
        agentRole: asRole(s.agentRole ?? s.role),
        title: String(s.title ?? "Work").slice(0, 80),
        detail: String(s.detail ?? "").slice(0, 280),
        kind: asKind(s.kind),
        output: typeof s.output === "string" ? s.output.slice(0, 900) : undefined,
        tool,
        checkpoint,
        spend: typeof s.spend === "number" ? s.spend : undefined,
        riskTitle: typeof s.riskTitle === "string" ? s.riskTitle : undefined,
      };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null)
    .slice(0, 14);

  if (steps.length < 4) return null;

  const risks = risksIn
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      return {
        level: asLevel(r.level),
        title: String(r.title ?? "Risk").slice(0, 80),
        detail: String(r.detail ?? "").slice(0, 280),
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 5);

  return {
    title: String(o.title ?? "Mission").slice(0, 60),
    summary: String(o.summary ?? "").slice(0, 400),
    budgetLimit: typeof o.budgetLimit === "number" ? o.budgetLimit : undefined,
    brandNotes: Array.isArray(o.brandNotes)
      ? o.brandNotes.map((n) => String(n)).slice(0, 4)
      : undefined,
    agents,
    steps,
    risks,
  };
}

const SYSTEM = `You are Helix, an autonomous operations planner for lean teams.
Return ONLY a JSON object (no markdown) matching:
{
  "title": string,
  "summary": string,
  "budgetLimit": number,
  "brandNotes": string[],
  "agents": [{ "role": one of planner|researcher|writer|email|social|ads|analyst|budget|brand|risk|ops }],
  "steps": [{
    "agentRole": same role enum,
    "title": string,
    "detail": string,
    "kind": "work"|"tool"|"checkpoint"|"heal"|"alert",
    "output": string,
    "tool": { "name": string, "target": string },
    "checkpoint": { "question": string, "context": string, "options": string[2-4] },
    "spend": number,
    "riskTitle": string
  }],
  "risks": [{ "level": "low"|"medium"|"high", "title": string, "detail": string }]
}
Rules:
- 8 to 12 steps, 5 to 9 agents.
- At least one checkpoint (human-in-the-loop), one tool step, one risk/alert, preferably one heal.
- Tool names look like browser.search, email.compose, ads.preview, code.exec, social.schedule.
- output is the actual operator note (concrete, numbered, no hype, no emoji).
- Spend is USD integers that sum to well under budgetLimit.
- Checkpoints must have real options that change the plan.
- Voice: senior operator. Short sentences. Numbers over adjectives.`;

export const planMission = createServerFn({ method: "POST" })
  .validator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const playbook = playbookById(data.playbookId);
    const local = fallbackPlan(data.goal, playbook, data.budgetLimit, data.brandVoice);

    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: true as const, source: "local" as const, plan: local };
    }

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          temperature: 0.4,
          max_tokens: 2200,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM },
            {
              role: "user",
              content: JSON.stringify({
                goal: data.goal,
                playbook: playbook?.name ?? "custom",
                budgetLimit: data.budgetLimit,
                brandVoice: data.brandVoice,
                roster:
                  "Mira planner, Cass researcher, Holt writer, Nia email, Reed social, Vale ads, Quin analyst, Sol budget, Ives brand, Kite risk, Arden ops",
              }),
            },
          ],
        }),
      });

      if (!res.ok) {
        return { ok: true as const, source: "local" as const, plan: local };
      }

      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = body.choices?.[0]?.message?.content ?? "";
      const coerced = coercePlan(extractJson(text));
      if (!coerced) {
        return { ok: true as const, source: "local" as const, plan: local };
      }
      if (!coerced.budgetLimit) coerced.budgetLimit = data.budgetLimit;
      return { ok: true as const, source: "grok" as const, plan: coerced };
    } catch {
      return { ok: true as const, source: "local" as const, plan: local };
    }
  });

const RebriefSchema = z.object({
  goal: z.string().min(1).max(1200),
  brandVoice: z.string().min(1).max(400),
  decision: z.string().min(1).max(400),
  note: z.string().min(1).max(600),
  remainingTitles: z.array(z.string().max(80)).max(12),
});

export const rebriefMission = createServerFn({ method: "POST" })
  .validator((input: unknown) => RebriefSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return {
        ok: true as const,
        note: `Redirect recorded: ${data.note}. Remaining work continues with the decision “${data.decision}”.`,
      };
    }

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          temperature: 0.3,
          max_tokens: 400,
          messages: [
            {
              role: "system",
              content:
                "You are Helix ops. A human redirected a swarm at a checkpoint. Write a 4–6 sentence operator note describing how remaining work changes. No markdown, no emoji, no hype.",
            },
            {
              role: "user",
              content: JSON.stringify(data),
            },
          ],
        }),
      });
      if (!res.ok) {
        return {
          ok: true as const,
          note: `Redirect recorded: ${data.note}`,
        };
      }
      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = (body.choices?.[0]?.message?.content ?? "").trim();
      return {
        ok: true as const,
        note: text || `Redirect recorded: ${data.note}`,
      };
    } catch {
      return {
        ok: true as const,
        note: `Redirect recorded: ${data.note}`,
      };
    }
  });
