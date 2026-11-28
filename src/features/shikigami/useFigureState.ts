import { skipToken, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Agent, AgentState } from "@/features/agents/api";
import type { Conversation, Turn } from "@/features/chat/api";
import { agentConversationKey } from "@/features/chat/scope";
import { tokenMs } from "./motion";
import { type FigureState, figureState } from "./state";

export function useFigureState(agentState: AgentState | null, turn: Turn | undefined): FigureState {
  const [ended, setEnded] = useState<string | null>(null);
  const id = turn?.id;
  const running = turn?.status === "running";
  const [seen, setSeen] = useState({ id, running });
  if (seen.id !== id || seen.running !== running) {
    setSeen({ id, running });
    if (id !== undefined && seen.id === id && seen.running && !running) setEnded(id);
  }
  useEffect(() => {
    if (ended === null) return;
    const timer = setTimeout(() => setEnded(null), tokenMs("--m-dur-bow"));
    return () => clearTimeout(timer);
  }, [ended]);
  return figureState(agentState, turn, id !== undefined && ended === id);
}

export function useRowFigureState(agent: Agent): FigureState {
  const cached = useQuery<Conversation>({
    queryKey: agentConversationKey(agent.id),
    queryFn: skipToken,
  });
  const last = cached.data?.turns.at(-1);
  const live = agent.state === "working" && last?.status === "running" ? last : undefined;
  return figureState(agent.state, live, false);
}
