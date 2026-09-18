import { Link } from "@tanstack/react-router";
import { MissionStatusChip } from "@/components/helix/status-chip";
import { playbookById } from "@/lib/helix/playbooks";
import { money } from "@/lib/helix/store";
import type { Mission } from "@/lib/helix/types";

export function MissionCard({ mission }: { mission: Mission }) {
  const done = mission.steps.filter((s) => s.status === "done").length;
  const pb = playbookById(mission.playbookId);

  return (
    <Link
      to="/missions/$id"
      params={{ id: mission.id }}
      className="block rounded-lg bg-card p-4 shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{pb?.name ?? "Custom"}</p>
          <h3 className="mt-1 font-display text-2xl leading-tight tracking-tight">
            {mission.title}
          </h3>
        </div>
        <MissionStatusChip status={mission.status} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{mission.summary}</p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
        <div>
          <dt>Progress</dt>
          <dd className="mt-0.5 tabular text-foreground">
            {done}/{mission.steps.length}
          </dd>
        </div>
        <div>
          <dt>Spend</dt>
          <dd className="mt-0.5 tabular text-foreground">{money(mission.budget.spent)}</dd>
        </div>
        <div>
          <dt>Brand</dt>
          <dd className="mt-0.5 tabular text-foreground">{mission.brand.score}</dd>
        </div>
      </dl>
    </Link>
  );
}
