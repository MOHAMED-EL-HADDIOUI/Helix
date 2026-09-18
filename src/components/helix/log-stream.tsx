import { useEffect, useRef } from "react";
import type { LogEntry } from "@/lib/helix/types";
import { cn } from "@/lib/utils";

export function LogStream({ entries }: { entries: LogEntry[] }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [entries.length]);

  const shown = entries.slice(-40);

  return (
    <section className="rounded-lg bg-card p-4 shadow-[var(--shadow-border)]">
      <p className="text-xs tracking-wide text-muted-foreground uppercase">Live log</p>
      <ol className="mt-3 max-h-64 space-y-2 overflow-y-auto font-mono text-[11px] leading-relaxed">
        {shown.map((entry) => (
          <li
            key={entry.id}
            className={cn(
              "text-muted-foreground",
              entry.tone === "ok" && "text-ok",
              entry.tone === "warn" && "text-warn",
              entry.tone === "danger" && "text-danger",
            )}
          >
            <span className="tabular text-muted-foreground/70">
              {new Date(entry.at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>{" "}
            {entry.text}
          </li>
        ))}
        <div ref={end} />
      </ol>
    </section>
  );
}
