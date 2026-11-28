import { cn } from "@/lib/utils";

export const HITOGATA_PATH =
  "M21 18.4A8 8 0 1 1 27 18.4L27 22L43 21L45.5 24.5L43 29L33 29L34 46L36.5 50L33 51L33 62L26.5 62L25 52L24 50.5L23 52L21.5 62L15 62L15 51L11.5 50L14 46L15 29L5 29L2.5 24.5L5 21L21 22Z";

export function Hitogata({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 64" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d={HITOGATA_PATH} fill="currentColor" />
    </svg>
  );
}

export function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("shrink-0", className)}>
      <rect x="1" y="1" width="38" height="38" rx="5" className="fill-seal" />
      <rect
        x="4"
        y="4"
        width="32"
        height="32"
        rx="3"
        fill="none"
        strokeWidth="1.2"
        strokeOpacity="0.55"
        className="stroke-seal-foreground"
      />
      <path
        d={HITOGATA_PATH}
        transform="translate(10 6.5) scale(0.4167 0.4219)"
        className="fill-seal-foreground"
      />
    </svg>
  );
}
