import type { ReactNode } from "react";

export function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="flex flex-col gap-3 border-t border-border pt-4">
      <h3 className="font-heading text-base font-bold">{label}</h3>
      {children}
    </section>
  );
}
