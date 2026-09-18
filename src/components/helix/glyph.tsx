import type { RosterMember } from "@/lib/helix/roster";
import { cn } from "@/lib/utils";

export function AgentGlyph({
  glyph,
  className,
}: {
  glyph: RosterMember["glyph"];
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" className={cn("size-3.5", className)} fill="none" aria-hidden>
      {glyph === "ring" && <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="1.5" />}
      {glyph === "square" && (
        <rect x="5" y="5" width="10" height="10" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "diamond" && (
        <path d="M10 4 L16 10 L10 16 L4 10 Z" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "tri" && (
        <path d="M10 4.5 L16 15.5 H4 Z" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "plus" && (
        <path d="M10 4.5 V15.5 M4.5 10 H15.5" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "bar" && (
        <>
          <path d="M6 14 V8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 14 V5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 14 V10" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
      {glyph === "dot" && <circle cx="10" cy="10" r="3.2" fill="currentColor" />}
      {glyph === "hex" && (
        <path d="M10 3.5 L16 7 V13 L10 16.5 L4 13 V7 Z" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "arc" && (
        <path d="M5 13 A6 6 0 1 1 15 13" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "cross" && (
        <path d="M6 6 L14 14 M14 6 L6 14" stroke="currentColor" strokeWidth="1.5" />
      )}
      {glyph === "wave" && (
        <path d="M3 11 C6 6 8 14 11 10 C14 6 16 14 17 11" stroke="currentColor" strokeWidth="1.5" />
      )}
    </svg>
  );
}
