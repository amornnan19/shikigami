import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { asAgentError } from "@/features/agents/api";
import { tokenMs, useReducedMotion } from "@/features/shikigami/motion";
import { cn } from "@/lib/utils";
import { MESSAGE_MAX_CHARS, type QueuedMessage } from "./api";
import type { ChatScope } from "./scope";

function QueueRow({ message, scope }: { message: QueuedMessage; scope: ChatScope }) {
  const client = useQueryClient();
  const [draft, setDraft] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const reduced = useReducedMotion();
  const refresh = () => client.invalidateQueries({ queryKey: scope.queueKey });
  const save = useMutation({
    mutationFn: (text: string) => scope.editQueued(message.id, text),
    onSuccess: () => {
      setDraft(null);
      void refresh();
    },
    onError: () => void refresh(),
  });
  const remove = useMutation({
    mutationFn: () => scope.removeQueued(message.id),
    onSuccess: () => void refresh(),
    onError: () => setLeaving(false),
  });
  const { mutate: removeMessage } = remove;
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => removeMessage(), tokenMs("--m-dur-stroke"));
    return () => clearTimeout(timer);
  }, [leaving, removeMessage]);
  const valid =
    draft !== null && draft.trim().length > 0 && Array.from(draft).length <= MESSAGE_MAX_CHARS;

  if (draft !== null) {
    return (
      <li className="flex flex-col gap-2">
        <textarea
          aria-label="Edit queued message"
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-h-14 resize-y rounded-md bg-paper-sunk px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {save.isError && (
          <p role="alert" className="text-sm text-destructive">
            {asAgentError(save.error).message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
            Cancel
          </Button>
          <Button type="button" size="sm" disabled={!valid} onClick={() => save.mutate(draft)}>
            Save
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className={cn("flex items-start gap-2", leaving ? "queue-out" : "queue-in")}>
      <p className="line-clamp-2 min-w-0 flex-1 text-sm break-words whitespace-pre-wrap">
        {message.text}
      </p>
      <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(message.text)}>
        Edit
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove queued message"
        onClick={() => (reduced ? remove.mutate() : setLeaving(true))}
      >
        <X />
      </Button>
    </li>
  );
}

export function QueueList({ scope, messages }: { scope: ChatScope; messages: QueuedMessage[] }) {
  if (messages.length === 0) return null;
  return (
    <section aria-label="Queue" className="px-6 pb-3">
      <div className="mx-auto w-full max-w-[760px] rounded-lg bg-paper-raised px-3.5 py-2.5 shadow-xs">
        <h3 className="mb-2 font-mono text-[11.5px] font-medium text-muted-foreground">
          Queued ({messages.length})
        </h3>
        <ul className="flex flex-col gap-2">
          {messages.map((message) => (
            <QueueRow key={message.id} message={message} scope={scope} />
          ))}
        </ul>
      </div>
    </section>
  );
}
