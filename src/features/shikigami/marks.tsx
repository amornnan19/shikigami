import { cn } from "@/lib/utils";

export function InkDrops({ className }: { className?: string }) {
  return (
    <span role="img" aria-label="Thinking" data-mark="drops" className={cn("drops", className)}>
      <i />
      <i />
      <i />
    </span>
  );
}

export function Enso() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" data-mark="enso" className="enso">
      <circle cx="22" cy="22" r="19.5" pathLength="100" transform="rotate(-100 22 22)" />
    </svg>
  );
}
