import { createFileRoute, Link } from "@tanstack/react-router";
import { Composer } from "@/components/helix/composer";
import { MissionCard } from "@/components/helix/mission-card";
import { ROSTER } from "@/lib/helix/roster";
import { useHelix } from "@/lib/helix/store";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const missions = useHelix((s) => s.missions);
  const recent = missions.slice(0, 3);

  return (
    <div className="space-y-14">
      <section className="helix-mesh -mx-4 rounded-xl px-4 py-10 sm:-mx-0 sm:px-8 sm:py-14">
        <p className="text-xs tracking-[0.18em] text-steel uppercase">Autonomous operator</p>
        <h1 className="helix-rise mt-4 max-w-3xl font-display text-[2.6rem] leading-[1.08] tracking-tight sm:text-6xl">
          Brief the swarm.
          <span className="block text-muted-foreground">It runs the company motion.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Describe a goal. Helix plans a team of specialists, executes with live tool use,
          pauses for you at the gates that matter, and heals the rest.
        </p>
      </section>

      <Composer />

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl tracking-tight">Standing roster</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Eleven operators. The planner picks a subset per mission.
            </p>
          </div>
          <Link to="/roster" className="text-sm text-steel hover:text-foreground">
            Full roster
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ROSTER.slice(0, 6).map((member) => (
            <li
              key={member.role}
              className="rounded-lg bg-card px-4 py-3 shadow-[var(--shadow-border)]"
            >
              <p className="text-sm font-medium">
                {member.name}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {member.role}
                </span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{member.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      {recent.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-3xl tracking-tight">Recent missions</h2>
            <Link to="/missions" className="text-sm text-steel hover:text-foreground">
              All missions
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {recent.map((mission) => (
              <MissionCard key={mission.id} mission={mission} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
