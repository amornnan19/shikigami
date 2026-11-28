import { openUrl } from "@tauri-apps/plugin-opener";
import { Check, Copy } from "lucide-react";
import { Children, Fragment, isValidElement, type ReactNode, useMemo, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { chipClass, tintClass } from "@/features/agents/colors";
import type { GroupMember } from "@/features/groups/api";
import { findMentions } from "@/features/groups/mentions";
import { Hitogata } from "@/features/shikigami/Hitogata";
import { cn } from "@/lib/utils";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const code = textOf(children).replace(/\n$/, "");

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="group relative my-2">
      <pre className="overflow-x-auto rounded-sm bg-paper-sunk p-2.5 pr-20 font-mono text-[12.5px] leading-5 shadow-xs">
        {children}
      </pre>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={copy}
        className="absolute top-2 right-2 h-7 px-2 text-xs"
      >
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}

function ExternalLink({ href, children }: { href?: string; children?: ReactNode }) {
  if (!href || !/^https?:\/\//i.test(href)) {
    return <span>{children}</span>;
  }
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        void openUrl(href);
      }}
      className="text-primary underline underline-offset-2"
    >
      {children}
    </a>
  );
}

function ImageAsLink({ src, alt }: { src?: string | Blob; alt?: string }) {
  const url = typeof src === "string" ? src : "";
  return (
    <span>
      {alt ? `${alt} ` : null}
      {url ? <ExternalLink href={url}>{url}</ExternalLink> : null}
    </span>
  );
}

export function MentionChip({ member }: { member: GroupMember }) {
  return (
    <span
      data-mention={member.agentId}
      className={`inline-flex items-center gap-[3px] rounded-full pr-[7px] pl-1 text-[0.93em] leading-[1.55] font-bold ${chipClass(member.color)}`}
    >
      <Hitogata className={`h-[11px] w-2 ${tintClass(member.color)}`} />@{member.name}
    </span>
  );
}

export function withMentions(text: string, members: GroupMember[]): ReactNode {
  const found = findMentions(text, members);
  if (found.length === 0) return text;
  const parts: ReactNode[] = [];
  let at = 0;
  for (const mention of found) {
    if (mention.start > at) {
      parts.push(<Fragment key={`text-${at}`}>{text.slice(at, mention.start)}</Fragment>);
    }
    parts.push(<MentionChip key={mention.start} member={mention.member} />);
    at = mention.end;
  }
  if (at < text.length) parts.push(<Fragment key={`text-${at}`}>{text.slice(at)}</Fragment>);
  return parts;
}

function chipped(children: ReactNode, members: GroupMember[]): ReactNode {
  return Children.map(children, (child) =>
    typeof child === "string" ? withMentions(child, members) : child,
  );
}

function componentsFor(members: GroupMember[]): Components {
  if (members.length === 0) return components;
  return {
    ...components,
    p: ({ children }) => <p className="my-2 leading-[22px]">{chipped(children, members)}</p>,
    li: ({ children }) => <li>{chipped(children, members)}</li>,
    td: ({ children }) => (
      <td className="border border-border px-2 py-1">{chipped(children, members)}</td>
    ),
    th: ({ children }) => (
      <th className="border border-border bg-muted px-2 py-1 text-left">
        {chipped(children, members)}
      </th>
    ),
  };
}

const components: Components = {
  a: ExternalLink,
  img: ImageAsLink,
  pre: CodeBlock,
  code: ({ className, children }) => (
    <code
      className={
        className
          ? "font-mono"
          : "rounded-sm bg-paper-sunk px-1 py-0.5 font-mono text-[0.9em] shadow-xs"
      }
    >
      {children}
    </code>
  ),
  p: ({ children }) => <p className="my-2 leading-[22px]">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal pl-6">{children}</ol>,
  h1: ({ children }) => <h3 className="mt-4 mb-2 text-xl font-semibold">{children}</h3>,
  h2: ({ children }) => <h4 className="mt-4 mb-2 text-lg font-semibold">{children}</h4>,
  h3: ({ children }) => <h5 className="mt-3 mb-1 font-semibold">{children}</h5>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-border pl-3 text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto">
      <table className="border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-border bg-muted px-2 py-1 text-left">{children}</th>
  ),
  td: ({ children }) => <td className="border border-border px-2 py-1">{children}</td>,
};

export function Markdown({
  text,
  members,
  trailing = false,
}: {
  text: string;
  members?: GroupMember[];
  trailing?: boolean;
}) {
  const mapped = useMemo(() => componentsFor(members ?? []), [members]);
  return (
    <div
      className={cn(
        "min-w-0 break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        trailing && "brush-trail",
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={mapped}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
