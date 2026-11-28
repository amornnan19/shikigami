import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function rowClass(selected: boolean) {
  return cn(
    "flex min-h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
    selected ? "bg-paper-raised shadow-sm" : "hover:bg-hover",
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="px-2.5 pb-1 text-xs font-bold tracking-[0.02em] text-muted-side">{children}</h2>
  );
}

export function NewRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 flex h-10 w-full items-center gap-2.5 rounded-md border border-dashed border-line-strong px-2.5 text-left text-[13.5px] font-medium text-muted-side outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="grid size-8 shrink-0 place-items-center text-foreground">
        <Plus className="size-4" />
      </span>
      {label}
    </button>
  );
}

export function NeedsYou() {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-[3px] border border-seal/60 bg-seal/10 px-1.5 pt-1 pb-[3px] text-[11px] leading-none font-bold tracking-[0.03em] text-seal-text">
      Needs you
      <span
        role="img"
        aria-label="Waiting for you"
        className="size-1.5 shrink-0 animate-pulse rounded-full bg-seal"
      />
    </span>
  );
}

export function NeedsAttention() {
  return (
    <span
      role="img"
      aria-label="Needs attention"
      className="size-2 shrink-0 rounded-full bg-warning"
    />
  );
}

export function Running() {
  return (
    <span
      data-sidebar-state="working"
      className="inline-flex shrink-0 items-center gap-2 text-xs whitespace-nowrap text-muted-side"
    >
      <span aria-hidden="true" className="ripple" />
      Running
    </span>
  );
}
