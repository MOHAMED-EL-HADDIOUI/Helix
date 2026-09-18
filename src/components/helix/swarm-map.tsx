import { AgentGlyph } from "@/components/helix/glyph";
import { memberByRole } from "@/lib/helix/roster";
import type { Agent } from "@/lib/helix/types";
import { cn } from "@/lib/utils";

export function SwarmMap({ agents, compact = false }: { agents: Agent[]; compact?: boolean }) {
  const w = 400;
  const h = compact ? 220 : 260;
  const cx = w / 2;
  const cy = h / 2;
  const rx = compact ? 132 : 148;
  const ry = compact ? 72 : 88;

  return (
    <div className="relative overflow-hidden rounded-lg bg-background/50 shadow-[var(--shadow-border)]">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-auto w-full"
        role="img"
        aria-label="Swarm of operators"
      >
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          className="helix-orbit"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.12"
        />
        <circle cx={cx} cy={cy} r="28" fill="none" stroke="currentColor" strokeOpacity="0.16" />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="fill-muted-foreground"
          fontSize="9"
          letterSpacing="1.4"
        >
          HELIX
        </text>
        {agents.map((agent, i) => {
          const angle = (i / Math.max(agents.length, 1)) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(angle) * rx;
          const y = cy + Math.sin(angle) * ry;
          const working = agent.status === "working";
          return (
            <g key={agent.id}>
              <line
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="currentColor"
                strokeOpacity={working ? 0.28 : 0.1}
                strokeDasharray={working ? "4 4" : undefined}
                className={working ? "helix-pulse" : undefined}
              />
              <circle
                cx={x}
                cy={y}
                r={working ? 16 : 13}
                fill="var(--color-card)"
                stroke="currentColor"
                strokeOpacity={working ? 0.7 : 0.28}
                className={working ? "helix-pulse" : undefined}
              />
              <text
                x={x}
                y={y + 3}
                textAnchor="middle"
                fontSize="8"
                className="fill-foreground"
              >
                {agent.name.slice(0, 4)}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="grid grid-cols-2 gap-1 border-t border-border p-2 sm:grid-cols-3">
        {agents.map((agent) => {
          const member = memberByRole(agent.role);
          return (
            <li
              key={agent.id}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-sm px-2 text-xs",
                agent.status === "working" && "bg-ok-dim text-ok",
                agent.status === "waiting" && "bg-warn-dim text-warn",
              )}
            >
              <AgentGlyph glyph={member.glyph} className="shrink-0 opacity-80" />
              <span className="truncate text-foreground">{agent.name}</span>
              <span className="ml-auto truncate text-muted-foreground">{agent.role}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
