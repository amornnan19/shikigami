import type { AgentState } from "@/features/agents/api";
import type { Turn } from "@/features/chat/api";

export type FigureState = "idle" | "thinking" | "writing" | "tool" | "waiting" | "done" | "failed";

export function figureState(
  agentState: AgentState | null,
  turn: Turn | null | undefined,
  justEnded: boolean,
): FigureState {
  if (turn?.status === "running") {
    if (turn.items.some((item) => item.type === "approval" && item.status === "pending")) {
      return "waiting";
    }
    if (turn.items.some((item) => item.type === "step" && item.status === "running")) {
      return "tool";
    }
    return turn.items.at(-1)?.type === "text" ? "writing" : "thinking";
  }
  if (agentState === "waiting-for-you") return "waiting";
  if (!turn) return agentState === "working" ? "thinking" : "idle";
  if (justEnded) {
    if (turn.status === "completed") return "done";
    if (turn.status === "failed") return "failed";
  }
  return "idle";
}
