import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AlignLeft, Layers, Shield, Users } from "lucide-react";
import { useEffect } from "react";
import { HelixMark } from "@/components/helix/mark";
import { useHelix } from "@/lib/helix/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Brief", icon: AlignLeft, match: (p: string) => p === "/" },
  {
    to: "/missions",
    label: "Missions",
    icon: Layers,
    match: (p: string) => p.startsWith("/missions"),
  },
  { to: "/roster", label: "Roster", icon: Users, match: (p: string) => p.startsWith("/roster") },
  { to: "/guards", label: "Guards", icon: Shield, match: (p: string) => p.startsWith("/guards") },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hydrate = useHelix((s) => s.hydrate);
  const hydrated = useHelix((s) => s.hydrated);
  const live = useHelix(
    (s) => s.missions.filter((m) => m.status === "running" || m.status === "paused").length,
  );

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <HelixMark className="size-6" />
            <span className="font-display text-xl tracking-tight">Helix</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex h-10 items-center rounded-md px-3 text-sm transition-[color,background-color] duration-150",
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <p className="hidden text-xs text-muted-foreground sm:block">
            <span className="tabular text-steel">{live}</span> live
            <span className="mx-2 text-border">/</span>
            11 operators
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 sm:pt-10 md:pb-12">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 md:hidden">
        <div className="grid grid-cols-4 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1">
          {NAV.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px]",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-4" strokeWidth={1.6} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
