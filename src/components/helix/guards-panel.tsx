import { Progress } from "@/components/ui/progress";
import { money } from "@/lib/helix/store";
import type { Mission } from "@/lib/helix/types";
import { cn } from "@/lib/utils";

export function GuardsPanel({ mission }: { mission: Mission }) {
  const used = mission.budget.limit === 0 ? 0 : (mission.budget.spent / mission.budget.limit) * 100;
  const hot = used >= 80;

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-card p-4 shadow-[var(--shadow-border)]">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">Budget</p>
        <p className="mt-2 font-display text-3xl tabular tracking-tight">
          {money(mission.budget.spent)}
          <span className="ml-2 text-base text-muted-foreground">
            / {money(mission.budget.limit)}
          </span>
        </p>
        <Progress value={used} className="mt-3" />
        <p className={cn("mt-2 text-xs", hot ? "text-warn" : "text-muted-foreground")}>
          {hot ? "Approaching cap. Heal reserve is protected." : "Within cap. Paid cannot steal from owned."}
        </p>
      </section>

      <section className="rounded-lg bg-card p-4 shadow-[var(--shadow-border)]">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">Brand</p>
        <p className="mt-2 font-display text-3xl tabular tracking-tight">
          {mission.brand.score}
          <span className="ml-2 text-base text-muted-foreground">/ 100</span>
        </p>
        <Progress value={mission.brand.score} className="mt-3" />
        <ul className="mt-3 space-y-1.5">
          {mission.brand.notes.slice(0, 3).map((note) => (
            <li key={note} className="text-xs leading-relaxed text-muted-foreground">
              {note}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg bg-card p-4 shadow-[var(--shadow-border)]">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">Predictive risk</p>
        <ul className="mt-3 space-y-3">
          {mission.risks.length === 0 && (
            <li className="text-sm text-muted-foreground">No open risks.</li>
          )}
          {mission.risks.map((risk) => (
            <li key={risk.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium">{risk.title}</p>
                <span
                  className={cn(
                    "text-[11px] tracking-wide uppercase",
                    risk.level === "high" && "text-danger",
                    risk.level === "medium" && "text-warn",
                    risk.level === "low" && "text-muted-foreground",
                  )}
                >
                  {risk.status}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{risk.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
