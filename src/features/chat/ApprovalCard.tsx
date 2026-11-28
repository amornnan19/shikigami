import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Seal } from "@/features/shikigami/Hitogata";
import { cn } from "@/lib/utils";
import { type Approval, answerApproval } from "./api";

const OUTCOME_LABEL = {
  allowed: "Allowed",
  "timed-out": "Timed out",
} as const;

export function outcomeLabel(approval: Approval): string {
  if (approval.status === "pending") return "Waiting for you";
  if (approval.status === "allowed" || approval.status === "timed-out") {
    return OUTCOME_LABEL[approval.status];
  }
  if (approval.answeredBy === "stop") return "Denied because the turn stopped";
  if (approval.answeredBy === "relay") return "Denied because the request was interrupted";
  if (approval.answeredBy === "shutdown") return "Denied because Shikigami closed";
  return "Denied";
}

export function outcomeStamp(approval: Approval): string {
  if (approval.status === "allowed") return "Allowed";
  if (approval.status === "timed-out") return "Timed out";
  return "Denied";
}

export function outcomeBy(approval: Approval): string {
  if (approval.status === "timed-out" || approval.answeredBy === "timeout") return "No answer";
  if (approval.answeredBy === "stop") return "Turn stopped";
  if (approval.answeredBy === "relay") return "Request interrupted";
  if (approval.answeredBy === "shutdown") return "Shikigami closed";
  return "You";
}

export function folderName(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? path;
}

const HIDDEN = /[\p{Cc}؜​-‏‪-‮⁠-⁩﻿]/gu;

export function visibleText(text: string): string {
  return text.replace(HIDDEN, (character) => {
    if (character === "\n" || character === "\t") return character;
    const code = (character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0");
    return `\\u${code}`;
  });
}

function timeOf(millis: number): string {
  return new Date(millis).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function ApprovalCard({
  approval,
  name,
  showName = true,
}: {
  approval: Approval;
  name: string;
  showName?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const answer = useMutation({
    mutationFn: (allow: boolean) => answerApproval(approval.id, allow),
  });
  const pending = approval.status === "pending";
  const verb = approval.tool === "Bash" ? "wants to run" : "wants to use";
  const folder = folderName(approval.folder);
  const details = (
    <>
      <p className="text-xs text-muted-foreground">
        in{" "}
        <span
          data-approval-where=""
          title={approval.folder}
          className="font-mono break-all text-foreground"
        >
          {visibleText(approval.target ?? folder)}
        </span>
      </p>
      {approval.tool === "Bash" && (
        <p className="text-xs text-muted-foreground">
          Runs in the sandbox: no network, writes only in {folder}.
        </p>
      )}
      {approval.reason && (
        <p data-approval-reason="" className="text-xs break-words text-muted-foreground italic">
          {name} says: {visibleText(approval.reason)}
        </p>
      )}
    </>
  );
  const toggle = (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}
      className="rounded-md text-xs underline decoration-line-strong underline-offset-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {expanded ? "Hide full request" : "Show full request"}
    </button>
  );
  const full = expanded && (
    <pre
      data-approval-detail=""
      className="max-h-72 overflow-auto rounded-sm bg-paper-sunk p-2 font-mono text-xs leading-5 whitespace-pre-wrap break-all shadow-xs"
    >
      {visibleText(approval.detail)}
    </pre>
  );
  if (!pending) {
    return (
      <section
        aria-label="Approval request"
        data-approval={approval.id}
        data-status={approval.status}
        className="grid gap-2 rounded-lg px-3.5 py-2.5 text-[13px] text-muted-foreground shadow-xs"
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span>
            {showName && <span className="font-medium text-foreground">{name} </span>}
            {approval.tool === "Bash" && "Bash"}
          </span>
          <code
            data-approval-summary=""
            className="min-w-0 font-mono text-xs break-all text-foreground"
          >
            {visibleText(approval.summary)}
          </code>
          {toggle}
          <span className="flex-1" />
          <p
            data-approval-outcome=""
            title={outcomeLabel(approval)}
            className="flex items-center gap-2"
          >
            <span
              className={cn(
                "inline-block -rotate-[4deg] rounded-[3px] border-[1.5px] border-current px-1.5 pt-1 pb-[3px] text-[10.5px] leading-none font-bold tracking-[0.06em] whitespace-nowrap",
                approval.status === "allowed" && "text-success",
                approval.status === "denied" && "text-destructive",
              )}
            >
              {outcomeStamp(approval)}
            </span>
            <span>
              {outcomeBy(approval)}
              {approval.answeredAt !== null && ` · ${timeOf(approval.answeredAt)}`}
            </span>
          </p>
        </div>
        {expanded && (
          <div className="grid gap-2">
            {details}
            {full}
          </div>
        )}
      </section>
    );
  }
  return (
    <section
      aria-label="Approval request"
      data-approval={approval.id}
      data-status={approval.status}
      className="card-in grid gap-2.5 rounded-lg bg-paper-raised px-4 py-3.5 text-sm shadow-md"
    >
      <div className="flex items-center gap-2.5">
        <span className="seal-pulse size-5">
          <Seal className="size-5" />
        </span>
        <span className="min-w-0 flex-1 font-bold">
          {showName && <span>{name} </span>}
          <span className="font-normal text-muted-foreground">{verb}</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {timeOf(approval.createdAt)}
        </span>
      </div>
      <pre
        data-approval-summary=""
        className="max-h-60 overflow-auto rounded-sm bg-paper-sunk px-2.5 py-2 font-mono text-[12.5px] leading-5 whitespace-pre-wrap break-all shadow-xs"
      >
        {visibleText(approval.summary)}
      </pre>
      {details}
      <div>{toggle}</div>
      {full}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-xs text-muted-foreground">No answer means Deny.</span>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={answer.isPending}
            onClick={() => answer.mutate(false)}
          >
            Deny
          </Button>
          <Button size="sm" disabled={answer.isPending} onClick={() => answer.mutate(true)}>
            Allow once
          </Button>
        </div>
      </div>
      {answer.isError && (
        <span role="alert" className="text-xs text-destructive">
          This request can no longer be answered.
        </span>
      )}
    </section>
  );
}
