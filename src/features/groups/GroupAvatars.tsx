import { AgentAvatar } from "@/features/agents/AgentAvatar";
import { tintClass } from "@/features/agents/colors";
import { PaperFigure } from "@/features/shikigami/PaperFigure";
import { cn } from "@/lib/utils";
import type { GroupMember } from "./api";

export function GroupAvatars({
  members,
  limit = 2,
  figures,
}: {
  members: GroupMember[];
  limit?: number;
  figures?: Record<string, number>;
}) {
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      {members.slice(0, limit).map((member) => {
        const out = figures?.[member.agentId] ?? 0;
        const label = `${member.name}: ${out === 1 ? "1 paper figure out" : `${out} paper figures out`}`;
        return (
          <span key={member.agentId} className="relative">
            <AgentAvatar color={member.color} className="size-7" />
            {out > 0 && (
              <span
                role="img"
                aria-label={label}
                title={label}
                data-figure-count={member.agentId}
                className={cn(
                  "absolute -top-2 -right-1 flex items-center gap-px rounded-full bg-paper-raised px-1 text-[10px] leading-4 font-semibold shadow-xs",
                  tintClass(member.color),
                )}
              >
                <span aria-hidden="true" className="block h-3 w-2">
                  <PaperFigure tintClass={tintClass(member.color)} />
                </span>
                {out}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
