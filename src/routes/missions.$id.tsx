import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Pause, Play, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CheckpointDialog } from "@/components/helix/checkpoint-dialog";
import { GuardsPanel } from "@/components/helix/guards-panel";
import { LogStream } from "@/components/helix/log-stream";
import { MissionStatusChip } from "@/components/helix/status-chip";
import { SwarmMap } from "@/components/helix/swarm-map";
import { Timeline } from "@/components/helix/timeline";
import { Button } from "@/components/ui/button";
import { useHelix } from "@/lib/helix/store";

export const Route = createFileRoute("/missions/$id")({
  component: MissionBoard,
});

function MissionBoard() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const hydrated = useHelix((s) => s.hydrated);
  const mission = useHelix((s) => s.missions.find((m) => m.id === id));
  const pause = useHelix((s) => s.pause);
  const resume = useHelix((s) => s.resume);
  const removeMission = useHelix((s) => s.removeMission);
  const [showGate, setShowGate] = useState(true);

  const waiting = useMemo(
    () => mission?.steps.find((s) => s.status === "waiting" && s.kind === "checkpoint"),
    [mission],
  );

  useEffect(() => {
    if (waiting) setShowGate(true);
  }, [waiting?.id]);

  if (!hydrated) {
    return <p className="text-sm text-muted-foreground">Loading mission.</p>;
  }

  if (!mission) {
    return (
      <div className="rounded-xl bg-card p-8 shadow-[var(--shadow-border)]">
        <p className="font-display text-2xl">Mission not on the board.</p>
        <Link to="/missions" className="mt-4 inline-block text-sm text-steel">
          Back to missions
        </Link>
      </div>
    );
  }

  const active = mission.steps.find((s) => s.status === "running" || s.status === "waiting");
  const canPause = mission.status === "running";
  const canResume =
    mission.status === "paused" && !waiting && mission.steps.some((s) => s.status === "pending");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs tracking-[0.18em] text-steel uppercase">Mission</p>
            <MissionStatusChip status={mission.status} />
          </div>
          <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">{mission.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {mission.summary}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canPause && (
            <Button variant="secondary" onClick={() => pause(mission.id)}>
              <Pause className="size-4" />
              Pause
            </Button>
          )}
          {canResume && (
            <Button onClick={() => resume(mission.id)}>
              <Play className="size-4" />
              Resume
            </Button>
          )}
          {waiting && (
            <Button variant="outline" onClick={() => setShowGate(true)}>
              Open checkpoint
            </Button>
          )}
          {(mission.status === "complete" || mission.status === "failed") && (
            <Button
              variant="ghost"
              onClick={() => {
                removeMission(mission.id);
                void navigate({ to: "/missions" });
              }}
            >
              <Trash2 className="size-4" />
              Archive
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)_minmax(16rem,0.85fr)]">
        <div className="space-y-4">
          <SwarmMap agents={mission.agents} compact />
        </div>
        <div>
          <Timeline steps={mission.steps} agents={mission.agents} activeId={active?.id} />
        </div>
        <div className="space-y-4">
          <GuardsPanel mission={mission} />
          <LogStream entries={mission.log} />
        </div>
      </div>

      {waiting && showGate && (
        <CheckpointDialog
          mission={mission}
          step={waiting}
          onClose={() => setShowGate(false)}
        />
      )}
    </div>
  );
}
