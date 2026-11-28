import { describe, expect, it } from "vitest";
import type { Approval, Item, Step, Turn, TurnStatus } from "@/features/chat/api";
import { figureState } from "./state";

function turn(status: TurnStatus, items: Item[] = []): Turn {
  return {
    id: "t1",
    agentId: "a1",
    status,
    error: null,
    startedAt: 0,
    endedAt: null,
    kind: "user",
    fromAgentId: null,
    handOffs: [],
    routineName: null,
    userMessage: "hi",
    items,
  };
}

const text: Item = { type: "text", id: "x1", text: "Reading the notes" };

function step(status: Step["status"], id = "s1"): Step {
  return {
    type: "step",
    id,
    parentStepId: null,
    kind: "Read",
    title: "notes.txt",
    detail: null,
    status,
    task: null,
    result: null,
  };
}

function approval(status: Approval["status"]): Approval {
  return {
    type: "approval",
    id: "p1",
    tool: "Bash",
    summary: "ls",
    detail: "",
    reason: null,
    target: null,
    status,
    answeredBy: null,
    createdAt: 0,
    answeredAt: null,
    folder: "/tmp",
  };
}

describe("figureState", () => {
  it("is thinking while a turn runs with nothing yet", () => {
    expect(figureState("working", turn("running"), false)).toBe("thinking");
  });

  it("is writing while the reply streams and no step is open", () => {
    expect(figureState("working", turn("running", [text]), false)).toBe("writing");
  });

  it("is thinking again after a step ends and nothing new streams", () => {
    expect(figureState("working", turn("running", [text, step("done")]), false)).toBe("thinking");
  });

  it("is using a tool while a step is open, even after text", () => {
    expect(figureState("working", turn("running", [text, step("running")]), false)).toBe("tool");
  });

  it("counts a running subagent step as a tool", () => {
    const subagent = { ...step("running"), kind: "Agent" };
    expect(figureState("working", turn("running", [subagent]), false)).toBe("tool");
  });

  it("is waiting while an approval is pending, above any step", () => {
    const items = [step("running"), approval("pending")];
    expect(figureState("waiting-for-you", turn("running", items), false)).toBe("waiting");
  });

  it("is not waiting once the approval is answered", () => {
    expect(figureState("working", turn("running", [approval("allowed")]), false)).toBe("thinking");
  });

  it("is waiting when the agent needs you and no turn is loaded", () => {
    expect(figureState("waiting-for-you", null, false)).toBe("waiting");
  });

  it("is thinking for a working agent whose turn is not loaded", () => {
    expect(figureState("working", undefined, false)).toBe("thinking");
  });

  it("is done or failed only right after the turn ended", () => {
    expect(figureState("idle", turn("completed", [text]), true)).toBe("done");
    expect(figureState("idle", turn("failed"), true)).toBe("failed");
  });

  it("is idle for an old finished turn", () => {
    expect(figureState("idle", turn("completed", [text]), false)).toBe("idle");
    expect(figureState("needs-attention", turn("failed"), false)).toBe("idle");
  });

  it("is idle after a stop or an interruption", () => {
    expect(figureState("idle", turn("stopped"), true)).toBe("idle");
    expect(figureState("idle", turn("interrupted"), true)).toBe("idle");
  });

  it("is idle with nothing going on", () => {
    expect(figureState("idle", null, false)).toBe("idle");
    expect(figureState(null, undefined, false)).toBe("idle");
  });
});
