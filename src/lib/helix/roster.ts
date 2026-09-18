import type { AgentRole } from "./types";

export type RosterMember = {
  role: AgentRole;
  name: string;
  specialty: string;
  blurb: string;
  glyph: "ring" | "square" | "diamond" | "tri" | "plus" | "bar" | "dot" | "hex" | "arc" | "cross" | "wave";
};

export const ROSTER: RosterMember[] = [
  {
    role: "planner",
    name: "Mira",
    specialty: "Campaign architecture",
    blurb: "Turns a brief into a sequenced operating plan with named owners.",
    glyph: "ring",
  },
  {
    role: "researcher",
    name: "Cass",
    specialty: "Market intelligence",
    blurb: "Pulls signal from the open web and compresses it into decisions.",
    glyph: "bar",
  },
  {
    role: "writer",
    name: "Holt",
    specialty: "Narrative systems",
    blurb: "Builds the spine copy every channel will inherit.",
    glyph: "wave",
  },
  {
    role: "email",
    name: "Nia",
    specialty: "Lifecycle sequences",
    blurb: "Owns the inbox: cadence, offer, and reply paths.",
    glyph: "arc",
  },
  {
    role: "social",
    name: "Reed",
    specialty: "Public channels",
    blurb: "Schedules the public beat without breaking voice.",
    glyph: "dot",
  },
  {
    role: "ads",
    name: "Vale",
    specialty: "Paid acquisition",
    blurb: "Buys attention only where unit economics hold.",
    glyph: "tri",
  },
  {
    role: "analyst",
    name: "Quin",
    specialty: "Measurement",
    blurb: "Sizes the bet and keeps the score honest.",
    glyph: "plus",
  },
  {
    role: "budget",
    name: "Sol",
    specialty: "Capital allocation",
    blurb: "Splits the purse and kills work that cannot pay back.",
    glyph: "square",
  },
  {
    role: "brand",
    name: "Ives",
    specialty: "Voice and guardrails",
    blurb: "Holds the line on tone, claims, and forbidden phrases.",
    glyph: "diamond",
  },
  {
    role: "risk",
    name: "Kite",
    specialty: "Predictive risk",
    blurb: "Flags what will break before it does.",
    glyph: "cross",
  },
  {
    role: "ops",
    name: "Arden",
    specialty: "Self-healing ops",
    blurb: "Reroutes failed steps without waiting for a postmortem.",
    glyph: "hex",
  },
];

export function memberByRole(role: AgentRole): RosterMember {
  const found = ROSTER.find((m) => m.role === role);
  if (!found) return ROSTER[0]!;
  return found;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0] ?? "H").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}
