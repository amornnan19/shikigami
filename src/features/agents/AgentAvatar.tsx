import { Figure } from "@/features/shikigami/Figure";
import { Hitogata } from "@/features/shikigami/Hitogata";
import { Enso } from "@/features/shikigami/marks";
import type { FigureState } from "@/features/shikigami/state";
import { cn } from "@/lib/utils";
import { avatarClass, tintClass } from "./colors";

export function AgentAvatar({
  color,
  className,
  state,
}: {
  color: string;
  className?: string;
  state?: FigureState;
}) {
  return (
    <span
      aria-hidden="true"
      data-figure-state={state}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full",
        avatarClass(color),
        className,
      )}
    >
      {state ? (
        <Figure state={state} className={cn("mt-[3%] h-[88%] w-[72%]", tintClass(color))} />
      ) : (
        <Hitogata className={cn("h-2/3 w-auto", tintClass(color))} />
      )}
      {state === "tool" && <Enso />}
    </span>
  );
}
