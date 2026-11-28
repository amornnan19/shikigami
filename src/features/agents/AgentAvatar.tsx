import { Hitogata } from "@/features/shikigami/Hitogata";
import { cn } from "@/lib/utils";
import { avatarClass, tintClass } from "./colors";

export function AgentAvatar({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full",
        avatarClass(color),
        className,
      )}
    >
      <Hitogata className={cn("h-2/3 w-auto", tintClass(color))} />
    </span>
  );
}
