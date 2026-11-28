import { Hash } from "lucide-react";
import {
  NeedsAttention,
  NeedsYou,
  NewRow,
  rowClass,
  SectionHeading,
} from "@/features/agents/SidebarParts";
import type { Group } from "./api";

export function GroupList({
  groups,
  selectedId,
  onSelect,
  onNew,
}: {
  groups: Group[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <section aria-label="Group chats" className="flex shrink-0 flex-col">
      <SectionHeading>Group chats</SectionHeading>
      <NewRow label="New group" onClick={onNew} />
      {groups.length === 0 && (
        <div className="px-2.5 text-sm text-muted-side">No group chats yet.</div>
      )}
      <ul className="flex flex-col gap-px">
        {groups.map((group) => (
          <li key={group.id}>
            <button
              type="button"
              aria-current={group.id === selectedId ? "true" : undefined}
              onClick={() => onSelect(group.id)}
              className={rowClass(group.id === selectedId)}
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-paper text-foreground shadow-xs"
              >
                <Hash className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{group.name}</span>
              {group.waitingForYou && <NeedsYou />}
              {group.attention && <NeedsAttention />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
