import { fakeClaudeSessionId } from "./fake-providers";

const init = () => ({
  type: "system",
  subtype: "init",
  tools: ["Read", "Edit", "Write", "Bash"],
  session_id: fakeClaudeSessionId(),
});

const say = (id: string, text: string) => ({
  type: "assistant",
  message: { id, content: [{ type: "text", text }] },
});

export function figureStream(holdSeconds: number): (object | string)[] {
  return [
    init(),
    `#sleep ${holdSeconds}`,
    say("m1", "Reading the notes now."),
    `#sleep ${holdSeconds}`,
    {
      type: "assistant",
      message: {
        id: "m2",
        content: [
          { type: "tool_use", id: "tool-a", name: "Read", input: { file_path: "notes.txt" } },
        ],
      },
    },
    `#sleep ${holdSeconds}`,
    {
      type: "user",
      message: {
        content: [
          { type: "tool_result", tool_use_id: "tool-a", content: "notes", is_error: false },
        ],
      },
    },
    `#approve ${JSON.stringify([{ tool: "Bash", input: { command: "ls -la", description: "List the files" } }])}`,
    say("m3", "The notes are read."),
    { type: "result", subtype: "success", is_error: false, result: "The notes are read." },
  ];
}

export function failingStream(holdSeconds: number): (object | string)[] {
  return [
    init(),
    `#sleep ${holdSeconds}`,
    {
      type: "result",
      subtype: "error_during_execution",
      is_error: true,
      result: "The run stopped.",
    },
  ];
}
