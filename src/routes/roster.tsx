import { createFileRoute } from "@tanstack/react-router";
import { AgentGlyph } from "@/components/helix/glyph";
import { ROSTER } from "@/lib/helix/roster";
import { useHelix } from "@/lib/helix/store";

export const Route = createFileRoute("/roster")({ component: RosterPage });

function RosterPage() {
  const missions = useHelix((s) => s.missions);

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs tracking-[0.18em] text-steel uppercase">Operators</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Roster</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          A standing swarm. Each mission pulls a subset. They collaborate, wait on you, and heal
          their own failures.
        </p>
      </header>
      <ul className="grid gap-3 md:grid-cols-2">
        {ROSTER.map((member) => {
          const deployed = missions.filter((m) =>
            m.agents.some((a) => a.role === member.role),
          ).length;
          return (
            <li
              key={member.role}
              className="flex gap-4 rounded-xl bg-card p-5 shadow-[var(--shadow-border)]"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-secondary text-steel">
                <AgentGlyph glyph={member.glyph} className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {member.name}
                  <span className="ml-2 text-xs font-normal tracking-wide text-muted-foreground uppercase">
                    {member.role}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-steel">{member.specialty}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{member.blurb}</p>
                <p className="mt-3 text-xs tabular text-muted-foreground">
                  {deployed} mission{deployed === 1 ? "" : "s"} on record
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
