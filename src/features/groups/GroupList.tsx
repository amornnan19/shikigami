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
    <section aria-label="Group chats" className="flex min-h-0 shrink flex-col">
      <SectionHeading>Group chats</SectionHeading>
      <NewRow label="New group" onClick={onNew} />
      {groups.length === 0 && (
        <div className="px-2.5 text-sm text-muted-foreground">No group chats yet.</div>
      )}
      <ul className="flex min-h-0 flex-col gap-px overflow-y-auto">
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
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-paper font-mono text-sm font-semibold text-muted-foreground shadow-xs"
              >
                #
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
