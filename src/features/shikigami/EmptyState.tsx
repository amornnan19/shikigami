import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Hitogata } from "./Hitogata";

export function EmptyState({
  children,
  action,
  compact = false,
  className,
}: {
  children: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center text-center text-muted-foreground",
        compact ? "gap-1.5 py-2 text-sm" : "gap-3 py-16",
        className,
      )}
    >
      <Hitogata className={compact ? "h-6 w-[18px]" : "h-10 w-[30px]"} />
      <p>{children}</p>
      {action}
    </div>
  );
}
