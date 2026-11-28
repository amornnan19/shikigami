import type { Group } from "@/features/groups/api";
import { GroupList } from "@/features/groups/GroupList";
import { Seal } from "@/features/shikigami/Hitogata";
import { useRowFigureState } from "@/features/shikigami/useFigureState";
import { AgentAvatar } from "./AgentAvatar";
import type { Agent, AgentState } from "./api";
import {
  NeedsAttention,
  NeedsYou,
  NewRow,
  Running,
  rowClass,
  SectionHeading,
} from "./SidebarParts";

function AgentRow({
  agent,
  selected,
  onSelect,
}: {
  agent: Agent;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const state = useRowFigureState(agent);
  return (
    <li>
      <button
        type="button"
        aria-current={selected ? "true" : undefined}
        onClick={() => onSelect(agent.id)}
        className={rowClass(selected)}
      >
        <AgentAvatar color={agent.color} state={state} />
        <span className="min-w-0 flex-1 truncate font-medium">{agent.name}</span>
        <StateMark state={agent.state} />
      </button>
    </li>
  );
}

function StateMark({ state }: { state: AgentState }) {
  if (state === "working") return <Running />;
  if (state === "waiting-for-you") return <NeedsYou />;
  if (state === "needs-attention") return <NeedsAttention />;
  return null;
}

export function AgentSidebar({
  agents,
  groups,
  selectedId,
  selectedGroupId,
  onSelect,
  onSelectGroup,
  onNew,
  onNewGroup,
}: {
  agents: Agent[];
  groups: Group[];
  selectedId: string | null;
  selectedGroupId: string | null;
  onSelect: (id: string) => void;
  onSelectGroup: (id: string) => void;
  onNew: () => void;
  onNewGroup: () => void;
}) {
  return (
    <aside
      aria-label="Shikigami"
      className="flex h-screen w-[268px] shrink-0 flex-col gap-4 border-r border-border bg-paper-sunk px-2.5 pt-5 pb-2.5"
    >
      <div className="flex items-center px-2">
        <Seal className="size-[22px]" />
        <span
          lang="ja"
          aria-hidden="true"
          className="ml-[9px] font-heading text-base leading-none font-bold"
        >
          式神
        </span>
        <h1 className="ml-1.5 font-heading text-base leading-none font-bold">Shikigami</h1>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <section aria-label="Shikigami list" className="flex shrink-0 flex-col">
          <SectionHeading>Shikigami</SectionHeading>
          <NewRow label="New shikigami" onClick={onNew} />
          <ul className="flex flex-col gap-px">
            {agents.map((agent) => (
              <AgentRow
                key={agent.id}
                agent={agent}
                selected={agent.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </section>
        <GroupList
          groups={groups}
          selectedId={selectedGroupId}
          onSelect={onSelectGroup}
          onNew={onNewGroup}
        />
      </div>
    </aside>
  );
}
