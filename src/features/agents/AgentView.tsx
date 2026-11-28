import { Settings } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Step } from "@/features/chat/api";
import { Composer } from "@/features/chat/Composer";
import { QueueList } from "@/features/chat/QueueList";
import { ResumeBar } from "@/features/chat/ResumeBar";
import { agentScope } from "@/features/chat/scope";
import { Transcript } from "@/features/chat/Transcript";
import { useConversation, useQueue } from "@/features/chat/useConversation";
import { AUTH_MODE_LABELS } from "@/features/providers/api";
import { FigureTray } from "@/features/shikigami/FigureTray";
import { useFigureState } from "@/features/shikigami/useFigureState";
import { AgentAvatar } from "./AgentAvatar";
import { AgentSettingsDialog } from "./AgentSettingsDialog";
import { AttentionBanner, isBlocked } from "./AttentionBanner";
import type { Agent, Deleted } from "./api";

export function AgentView({
  agent,
  onDeleted,
}: {
  agent: Agent;
  onDeleted: (outcome: Deleted, askedForTrash: boolean) => void;
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const scope = useMemo(() => agentScope(agent.id), [agent.id]);
  const { query, loadOlder, loadingOlder } = useConversation(scope);
  const queue = useQueue(scope);
  const turns = query.data?.turns ?? [];
  const last = turns.at(-1);
  const runningTurnId = last?.status === "running" ? last.id : null;
  const running = agent.state === "working" || runningTurnId !== null;
  const blockedReason = isBlocked(agent) ? (agent.attention?.message ?? null) : null;
  const waiting = queue.data?.length ?? 0;
  const figure = useFigureState(agent.state, last);

  return (
    <section aria-label="Shikigami" className="flex h-screen min-w-0 flex-1 flex-col">
      <header
        data-figure-host=""
        className="flex min-h-[62px] items-center gap-3 border-b border-border px-6"
      >
        <span data-figure-avatar="" className="block shrink-0">
          <AgentAvatar color={agent.color} className="size-7" state={figure} />
        </span>
        <div className="grid min-w-0 leading-tight">
          <h2 className="truncate font-heading text-lg font-semibold">{agent.name}</h2>
          <span className="truncate font-mono text-[11.5px] text-muted-foreground">
            {agent.model}
          </span>
        </div>
        <FigureTray
          steps={(last?.items ?? []).filter((item): item is Step => item.type === "step")}
          color={agent.color}
        />
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-paper-raised px-[9px] py-1.5 text-xs leading-none font-medium text-muted-foreground shadow-xs">
          {AUTH_MODE_LABELS[agent.effectiveAuthMode]}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Shikigami settings"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings />
        </Button>
      </header>
      <AttentionBanner agent={agent} />
      {query.isError && (
        <p role="alert" className="px-6 py-3 text-sm text-destructive">
          Could not load the conversation.
        </p>
      )}
      <Transcript
        turns={turns}
        hasMore={query.data?.hasMore ?? false}
        loadingOlder={loadingOlder}
        loaded={query.isSuccess}
        onLoadOlder={loadOlder}
        color={agent.color}
        name={agent.name}
      />
      <QueueList scope={scope} messages={queue.data ?? []} />
      {waiting > 0 && !running && blockedReason === null && (
        <ResumeBar
          scope={scope}
          count={waiting}
          interrupted={agent.attention?.code === "last-turn-interrupted"}
        />
      )}
      <Composer
        scope={scope}
        running={running}
        runningTurnId={runningTurnId}
        blockedReason={blockedReason}
      />
      <AgentSettingsDialog
        agent={agent}
        running={running}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onDeleted={onDeleted}
      />
    </section>
  );
}
