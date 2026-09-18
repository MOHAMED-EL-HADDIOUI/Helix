import { createFileRoute, Link } from "@tanstack/react-router";
import { MissionCard } from "@/components/helix/mission-card";
import { useHelix } from "@/lib/helix/store";

export const Route = createFileRoute("/missions/")({
  component: MissionsIndex,
});

function MissionsIndex() {
  const missions = useHelix((s) => s.missions);
  const hydrated = useHelix((s) => s.hydrated);

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs tracking-[0.18em] text-steel uppercase">Operations</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Missions</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Every deploy is a mission. Live ones pause when they need a human. Completed ones keep
          the report.
        </p>
      </header>

      {!hydrated ? (
        <p className="text-sm text-muted-foreground">Loading the board.</p>
      ) : missions.length === 0 ? (
        <div className="rounded-xl bg-card p-8 shadow-[var(--shadow-border)]">
          <p className="font-display text-2xl">No missions yet.</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Open a brief, pick a playbook, and deploy. The swarm will plan before it spends.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Write a brief
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </div>
  );
}
