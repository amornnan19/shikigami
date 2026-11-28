import { ArrowRight, Check, ChevronDown, ChevronRight, Clock, Square, X } from "lucide-react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AgentAvatar } from "@/features/agents/AgentAvatar";
import { tintClass } from "@/features/agents/colors";
import type { GroupMember } from "@/features/groups/api";
import { FigureTray } from "@/features/shikigami/FigureTray";
import { InkDrops } from "@/features/shikigami/marks";
import { PaperFigure } from "@/features/shikigami/PaperFigure";
import { figureState } from "@/features/shikigami/state";
import {
  buildTree,
  groupStatusLabel,
  inBackground,
  isSubagent,
  type StepNode,
  stepsSummary,
  subagentLabel,
  withEffectiveStatus,
} from "@/features/shikigami/subagents";
import { cn } from "@/lib/utils";
import { ApprovalCard } from "./ApprovalCard";
import type { Approval, Step, StepStatus, TextItem, Turn } from "./api";
import { Markdown, MentionChip, withMentions } from "./Markdown";

const STATUS_LABEL: Record<StepStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
};

function StepIcon({ status }: { status: StepStatus }) {
  const className = "mt-[3px] size-3 shrink-0";
  return (
    <span role="img" aria-label={STATUS_LABEL[status]}>
      {status === "running" && (
        <span className={cn(className, "grid place-items-center")}>
          <span aria-hidden="true" className="ripple" />
        </span>
      )}
      {status === "done" && <Check className={cn(className, "text-success")} />}
      {status === "failed" && <X className={cn(className, "text-destructive")} />}
      {status === "stopped" && <Square className={cn(className, "text-muted-foreground")} />}
    </span>
  );
}

function StepDetail({ step }: { step: Step }) {
  if (!step.detail) return null;
  return (
    <pre className="mt-1 max-h-60 overflow-auto rounded-sm bg-paper-sunk p-2 font-mono text-xs leading-5 whitespace-pre-wrap break-all text-foreground shadow-xs">
      {step.detail}
    </pre>
  );
}

function StepRows({ nodes, tint, busy }: { nodes: StepNode[]; tint: string; busy: Set<string> }) {
  return (
    <ul className="mt-1.5 flex flex-col gap-1.5">
      {nodes.map((node) =>
        isSubagent(node.step) ? (
          <SubagentGroup
            key={node.step.id}
            node={node}
            tint={tint}
            running={busy.has(node.step.id)}
            busy={busy}
          />
        ) : (
          <li key={node.step.id} className="min-w-0">
            <div className="flex w-fit max-w-full items-start gap-2 rounded-md bg-paper-raised px-[7px] py-px font-mono text-[11.5px] leading-[1.6] shadow-xs">
              <StepIcon status={node.step.status} />
              <span className="font-medium text-foreground">{node.step.kind}</span>
              <span className="min-w-0 truncate">{node.step.title}</span>
            </div>
            <StepDetail step={node.step} />
          </li>
        ),
      )}
    </ul>
  );
}

function Clamped({ label, text }: { label: string; text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const box = useRef<HTMLParagraphElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: measure again when the text changes
  useLayoutEffect(() => {
    const element = box.current;
    if (element && !expanded) setOverflows(element.scrollHeight > element.clientHeight + 1);
  }, [text, expanded]);
  return (
    <div data-subagent-task="" className="mb-2">
      <span className="text-xs font-medium text-foreground">{label}</span>
      <p ref={box} className={cn("break-words whitespace-normal", !expanded && "line-clamp-3")}>
        {text}
      </p>
      {(overflows || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-xs underline outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

function SubagentGroup({
  node,
  tint,
  running,
  busy,
}: {
  node: StepNode;
  tint: string;
  running: boolean;
  busy: Set<string>;
}) {
  const { step } = node;
  const [chosen, setChosen] = useState<boolean | null>(null);
  const status: StepStatus = running ? "running" : step.status;
  const open = chosen ?? status === "running";
  const Chevron = open ? ChevronDown : ChevronRight;
  const label = subagentLabel(step);
  return (
    <li data-subagent={step.id} data-status={status} className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setChosen(!open)}
        className="flex w-full items-start gap-2 rounded-md px-1 py-0.5 text-left outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Chevron className="mt-0.5 size-3.5 shrink-0" />
        <span aria-hidden="true" className="mt-px block h-[18px] w-3.5 shrink-0">
          <PaperFigure tintClass={step.status === "failed" ? "text-destructive" : tint} />
        </span>
        <span className="font-medium text-foreground">{label.type}</span>
        <span className="min-w-0 flex-1 truncate">{label.task}</span>
        <span
          data-subagent-status=""
          className={cn("shrink-0 text-xs", step.status === "failed" && "text-destructive")}
        >
          {groupStatusLabel(status, inBackground(step))}
        </span>
      </button>
      {open && (
        <div className="mt-1 ml-2 border-l border-border pl-3">
          {step.task && <Clamped label="Task" text={step.task} />}
          {node.children.length > 0 && <StepRows nodes={node.children} tint={tint} busy={busy} />}
          {step.result && (
            <div data-subagent-result="" className="mt-2">
              <span className="text-xs font-medium text-foreground">Result</span>
              <p className="max-h-60 overflow-auto break-words whitespace-pre-wrap">
                {step.result}
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function Steps({ steps, tint }: { steps: Step[]; tint: string }) {
  const [chosen, setChosen] = useState<boolean | null>(null);
  const effective = withEffectiveStatus(steps);
  const busy = new Set(
    effective.filter((step) => isSubagent(step) && step.status === "running").map((s) => s.id),
  );
  const anyRunning = busy.size > 0;
  useEffect(() => {
    if (anyRunning) setChosen((current) => current ?? true);
  }, [anyRunning]);
  const open = chosen ?? false;
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <div className="text-sm text-muted-foreground">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setChosen(!open)}
        className="flex items-center gap-1 rounded-md bg-paper-raised px-[7px] py-px font-mono text-[11.5px] leading-[1.6] shadow-xs outline-none hover:bg-wash focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Chevron className="size-3.5" />
        {stepsSummary(steps)}
      </button>
      {open && (
        <div className="pl-1">
          <StepRows nodes={buildTree(steps)} tint={tint} busy={busy} />
        </div>
      )}
    </div>
  );
}

const FORMER_MEMBER: Pick<GroupMember, "name" | "color"> = {
  name: "Former member",
  color: "slate",
};

function Divider({ children }: { children: ReactNode }) {
  return (
    <p className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 font-mono text-[11.5px] text-muted-foreground before:h-px before:bg-border before:content-[''] after:h-px after:bg-border after:content-['']">
      <span className="max-w-prose text-center break-words">{children}</span>
    </p>
  );
}

function HandOffMarkers({ turn, members }: { turn: Turn; members?: GroupMember[] }) {
  if (!members) return null;
  return (
    <>
      {turn.handOffs.map((handOff, index) => {
        const member = members.find((candidate) => candidate.agentId === handOff.agentId);
        if (!member) return null;
        return (
          <p
            // biome-ignore lint/suspicious/noArrayIndexKey: a turn can hand the same task to one member twice
            key={index}
            data-hand-off={member.agentId}
            className="flex items-start gap-1.5 text-xs leading-5 text-muted-foreground"
          >
            <ArrowRight className="mt-0.5 size-3.5 shrink-0" />
            <span className="min-w-0">
              Handed to <MentionChip member={member} />
              <span className="ml-1 break-words">{handOff.task}</span>
            </span>
          </p>
        );
      })}
    </>
  );
}

export function TurnView({
  turn,
  members,
  color,
  name,
}: {
  turn: Turn;
  members?: GroupMember[];
  color?: string;
  name?: string;
}) {
  const notices = turn.items.filter((item): item is TextItem => item.type === "notice");
  const steps = turn.items.filter((item): item is Step => item.type === "step");
  const texts = turn.items.filter((item): item is TextItem => item.type === "text");
  const approvals = turn.items.filter((item): item is Approval => item.type === "approval");
  const author = members
    ? (members.find((member) => member.agentId === turn.agentId) ?? FORMER_MEMBER)
    : null;
  const identity = author ?? (name !== undefined && color !== undefined ? { name, color } : null);
  const state = figureState(null, turn, false);
  const reply = (
    <>
      {turn.items.map((item) => {
        if (item.type === "step") {
          return item.id === steps[0]?.id ? (
            <Steps key="steps" steps={steps} tint={tintClass(identity?.color ?? "slate")} />
          ) : null;
        }
        if (item.type === "text") {
          return (
            <Markdown
              key={item.id}
              text={item.text}
              members={members}
              trailing={turn.status === "running" && item.id === turn.items.at(-1)?.id}
            />
          );
        }
        if (item.type === "approval") {
          return (
            <ApprovalCard
              key={item.id}
              approval={item}
              name={identity?.name ?? "Shikigami"}
              showName={!author}
            />
          );
        }
        return null;
      })}
      <HandOffMarkers turn={turn} members={members} />
      {turn.status === "running" &&
        texts.length === 0 &&
        steps.length === 0 &&
        approvals.length === 0 && (
          <p role="status" className="text-sm text-muted-foreground">
            Working…
          </p>
        )}
      {turn.error && <p className="text-sm text-destructive">{turn.error}</p>}
      {turn.status === "stopped" && <p className="text-sm text-muted-foreground">Stopped</p>}
      {turn.status === "interrupted" && (
        <p className="text-sm text-muted-foreground">This reply was interrupted.</p>
      )}
    </>
  );
  const sender = members?.find((member) => member.agentId === turn.fromAgentId);
  return (
    <article
      data-turn-id={turn.id}
      data-figure-host=""
      className="flex flex-col gap-[18px] text-sm leading-[22px]"
    >
      {turn.routineName !== null && (
        <p
          data-part="routine-marker"
          className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-paper-raised px-[9px] py-1.5 text-xs leading-none font-medium text-muted-foreground shadow-xs"
        >
          <Clock className="size-3" aria-hidden="true" />
          Routine: {turn.routineName}
        </p>
      )}
      {turn.kind === "continuation" ? (
        <Divider>{turn.userMessage}</Divider>
      ) : turn.kind === "hand-off" ? (
        <div className="max-w-[82%] self-start rounded-[14px_14px_14px_4px] bg-paper-raised px-3.5 py-[9px] break-words whitespace-pre-wrap shadow-xs">
          <span className="block text-xs text-muted-foreground">
            Task from {sender?.name ?? FORMER_MEMBER.name}
          </span>
          {members ? withMentions(turn.userMessage, members) : turn.userMessage}
        </div>
      ) : turn.userMessage === "" ? null : (
        <div className="ml-auto max-w-[82%] rounded-[14px_14px_4px_14px] bg-wash px-3.5 py-[9px] break-words whitespace-pre-wrap shadow-xs">
          {members ? withMentions(turn.userMessage, members) : turn.userMessage}
        </div>
      )}
      {notices.map((item) => (
        <Divider key={item.id}>{item.text}</Divider>
      ))}
      {identity ? (
        <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5">
          <span data-figure-avatar="" className="block size-7">
            <AgentAvatar
              color={identity.color}
              className="size-7"
              state={members && turn.status === "running" ? state : undefined}
            />
          </span>
          <div className="flex min-h-7 items-center gap-2.5">
            <span className="truncate font-heading text-[15px] leading-7 font-semibold">
              {identity.name}
            </span>
            {state === "thinking" && <InkDrops />}
            {members && <FigureTray steps={steps} color={identity.color} />}
          </div>
          <div className="col-start-2 grid min-w-0 content-start gap-2">{reply}</div>
        </div>
      ) : (
        reply
      )}
    </article>
  );
}
