import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { uid } from "./ids";
import type { AgentStatus, LogEntry, Mission, RiskTolerance, Step } from "./types";

const STORAGE_KEY = "helix-ops-v1";

type Guards = {
  budgetLimit: number;
  brandVoice: string;
  riskTolerance: RiskTolerance;
};

type State = Guards & {
  missions: Mission[];
  hydrated: boolean;
  hydrate: () => void;
  setGuards: (patch: Partial<Guards>) => void;
  addMission: (mission: Mission) => void;
  removeMission: (id: string) => void;
  start: (id: string) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
  decide: (missionId: string, stepId: string, decision: string, note?: string) => void;
  patchMission: (id: string, fn: (mission: Mission) => Mission) => void;
};

let runGen = 0;
const timers = new Map<string, number>();

function clearTimer(id: string) {
  const t = timers.get(id);
  if (t) {
    window.clearTimeout(t);
    timers.delete(id);
  }
}

function log(text: string, extra?: Partial<LogEntry>): LogEntry {
  return {
    id: uid("lg"),
    at: Date.now(),
    text,
    tone: "default",
    ...extra,
  };
}

function agentStatusFor(mission: Mission, agentId: string): AgentStatus {
  const steps = mission.steps.filter((s) => s.agentId === agentId);
  if (steps.some((s) => s.status === "running")) return "working";
  if (steps.some((s) => s.status === "waiting")) return "waiting";
  if (steps.some((s) => s.status === "failed")) return "failed";
  if (steps.length > 0 && steps.every((s) => s.status === "done")) return "done";
  if (steps.some((s) => s.status === "pending" || s.status === "running")) return "queued";
  return "idle";
}

function syncAgents(mission: Mission): Mission {
  return {
    ...mission,
    agents: mission.agents.map((a) => ({
      ...a,
      status: agentStatusFor(mission, a.id),
    })),
    updatedAt: Date.now(),
  };
}

function applyStepFinish(mission: Mission, step: Step): Mission {
  let spent = mission.budget.spent;
  if (step.spend) spent = Math.min(mission.budget.limit, spent + step.spend);

  let brand = mission.brand.score;
  if (step.kind === "alert") brand = Math.max(62, brand - 4);
  if (step.kind === "heal") brand = Math.min(100, brand + 2);
  if (step.agentId && mission.agents.find((a) => a.id === step.agentId)?.role === "brand") {
    brand = Math.min(100, brand + 1);
  }

  const risks = mission.risks.map((r) => {
    if (step.riskId === r.id) {
      return { ...r, status: "triggered" as const };
    }
    if (step.kind === "heal" && r.status === "triggered") {
      return { ...r, status: "cleared" as const };
    }
    return r;
  });

  const steps = mission.steps.map((s) => (s.id === step.id ? { ...s, status: "done" as const } : s));
  const who = mission.agents.find((a) => a.id === step.agentId);

  return syncAgents({
    ...mission,
    steps,
    risks,
    budget: { ...mission.budget, spent },
    brand: { ...mission.brand, score: brand },
    log: [
      ...mission.log,
      log(`${who?.name ?? "Operator"} closed “${step.title}”.`, {
        agentId: step.agentId,
        tone: step.kind === "alert" ? "warn" : step.kind === "heal" ? "ok" : "default",
      }),
    ],
  });
}

function nextPending(mission: Mission): Step | undefined {
  return mission.steps.find((s) => s.status === "pending" || s.status === "waiting" || s.status === "running");
}

function completeIfDone(mission: Mission): Mission {
  const remaining = mission.steps.some((s) => s.status !== "done" && s.status !== "failed");
  if (remaining) return mission;
  return syncAgents({
    ...mission,
    status: "complete",
    log: [...mission.log, log("Mission complete. Swarm standing down.", { tone: "ok" })],
  });
}

function schedule(id: string, delay: number, fn: () => void) {
  clearTimer(id);
  const handle = window.setTimeout(fn, delay);
  timers.set(id, handle);
}

export const useHelix = create<State>()(
  persist(
    (set, get) => ({
      missions: [],
      budgetLimit: 25000,
      brandVoice: "Direct, numbered, no hype. Claims need a source.",
      riskTolerance: "balanced",
      hydrated: false,

      hydrate: () => {
        void Promise.resolve(useHelix.persist.rehydrate()).then(() => {
          set((s) => ({
            hydrated: true,
            missions: s.missions.map((m) =>
              m.status === "running" || m.status === "planning"
                ? { ...m, status: m.status === "planning" ? "ready" : "paused" }
                : m,
            ),
          }));
        });
      },

      setGuards: (patch) => set((s) => ({ ...s, ...patch })),

      addMission: (mission) =>
        set((s) => ({
          missions: [mission, ...s.missions].slice(0, 24),
        })),

      removeMission: (id) => {
        clearTimer(id);
        set((s) => ({ missions: s.missions.filter((m) => m.id !== id) }));
      },

      patchMission: (id, fn) =>
        set((s) => ({
          missions: s.missions.map((m) => (m.id === id ? fn(m) : m)),
        })),

      start: (id) => {
        runGen += 1;
        const gen = runGen;
        get().patchMission(id, (m) =>
          syncAgents({
            ...m,
            status: "running",
            log: [...m.log, log("Deployed. Swarm is live.")],
          }),
        );
        tick(id, gen);
      },

      pause: (id) => {
        clearTimer(id);
        runGen += 1;
        get().patchMission(id, (m) =>
          m.status === "running"
            ? syncAgents({
                ...m,
                status: "paused",
                steps: m.steps.map((s) =>
                  s.status === "running" ? { ...s, status: "pending" as const } : s,
                ),
                log: [...m.log, log("Paused by operator.")],
              })
            : m,
        );
      },

      resume: (id) => {
        const m = get().missions.find((x) => x.id === id);
        if (!m) return;
        if (m.status === "complete" || m.status === "failed") return;
        const waiting = m.steps.find((s) => s.status === "waiting");
        if (waiting) return;
        get().start(id);
      },

      decide: (missionId, stepId, decision, note) => {
        const m = get().missions.find((x) => x.id === missionId);
        if (!m) return;
        const step = m.steps.find((s) => s.id === stepId);
        if (!step) return;

        get().patchMission(missionId, (cur) => {
          const steps = cur.steps.map((s) =>
            s.id === stepId
              ? {
                  ...s,
                  status: "done" as const,
                  checkpoint: s.checkpoint
                    ? { ...s.checkpoint, decision, note }
                    : s.checkpoint,
                  output: note
                    ? `${s.output ? s.output + "\n\n" : ""}Decision: ${decision}. ${note}`
                    : `Decision: ${decision}.`,
                }
              : s,
          );
          const abort = /abort|kill all|stop swarm/i.test(decision);
          let next: Mission = {
            ...cur,
            steps,
            status: abort ? "failed" : "running",
            log: [
              ...cur.log,
              log(`Checkpoint: ${decision}${note ? " — " + note : ""}`, {
                agentId: step.agentId,
                tone: abort ? "danger" : "ok",
              }),
            ],
          };
          if (abort) {
            next = {
              ...next,
              steps: next.steps.map((s) =>
                s.status === "pending" ? { ...s, status: "failed" as const } : s,
              ),
            };
          }
          return syncAgents(next);
        });

        if (!/abort/i.test(decision)) {
          runGen += 1;
          const gen = runGen;
          tick(missionId, gen);
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        missions: s.missions,
        budgetLimit: s.budgetLimit,
        brandVoice: s.brandVoice,
        riskTolerance: s.riskTolerance,
      }),
    },
  ),
);

function tick(missionId: string, gen: number) {
  if (gen !== runGen) return;
  const state = useHelix.getState();
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission || mission.status !== "running") return;

  const current = nextPending(mission);
  if (!current) {
    state.patchMission(missionId, completeIfDone);
    return;
  }

  if (current.status === "waiting") {
    state.patchMission(missionId, (m) =>
      syncAgents({ ...m, status: "paused" }),
    );
    return;
  }

  if (current.kind === "checkpoint") {
    const who = mission.agents.find((a) => a.id === current.agentId);
    state.patchMission(missionId, (m) =>
      syncAgents({
        ...m,
        status: "paused",
        steps: m.steps.map((s) =>
          s.id === current.id ? { ...s, status: "waiting" as const } : s,
        ),
        log: [
          ...m.log,
          log(`${who?.name ?? "Operator"} is waiting on you.`, {
            agentId: current.agentId,
            tone: "warn",
          }),
        ],
      }),
    );
    return;
  }

  const who = mission.agents.find((a) => a.id === current.agentId);
  const startLine =
    current.kind === "tool" && current.tool
      ? `${who?.name ?? "Operator"} calling ${current.tool.name} → ${current.tool.target}`
      : current.kind === "heal"
        ? `${who?.name ?? "Ops"} is healing “${current.title}”.`
        : current.kind === "alert"
          ? `Risk: ${current.title}`
          : `${who?.name ?? "Operator"} started “${current.title}”.`;

  state.patchMission(missionId, (m) =>
    syncAgents({
      ...m,
      steps: m.steps.map((s) =>
        s.id === current.id ? { ...s, status: "running" as const } : s,
      ),
      log: [
        ...m.log,
        log(startLine, {
          agentId: current.agentId,
          tone: current.kind === "alert" ? "warn" : current.kind === "heal" ? "ok" : "default",
        }),
      ],
    }),
  );

  const delay = Math.max(700, Math.min(current.durationMs, 1600));
  schedule(missionId, delay, () => {
    if (gen !== runGen) return;
    const latest = useHelix.getState().missions.find((m) => m.id === missionId);
    if (!latest || latest.status !== "running") return;
    const running = latest.steps.find((s) => s.id === current.id);
    if (!running) return;
    useHelix.getState().patchMission(missionId, (m) => {
      const finished = applyStepFinish(m, running);
      return completeIfDone(finished);
    });
    const after = useHelix.getState().missions.find((m) => m.id === missionId);
    if (after?.status === "running") {
      schedule(missionId, 280, () => tick(missionId, gen));
    }
  });
}

export function money(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}
