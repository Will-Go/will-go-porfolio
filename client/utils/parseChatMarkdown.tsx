import type { ReactNode } from "react";
import Link from "next/link";

const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
const UNORDERED_ITEM = /^\s*[-*]\s+(.+)$/;
const ORDERED_ITEM = /^\s*\d+\.\s+(.+)$/;

function safeHref(href: string): string | null {
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" || url.protocol === "https:") return trimmed;
  } catch {
    return null;
  }
  return null;
}

function stripHtml(content: string) {
  return content.replace(/<\/?[a-z][^>]*>/gi, "");
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index));

    if (match[1]) {
      nodes.push(
        <strong key={`${keyPrefix}-bold-${key}`} className="font-semibold">
          {match[1]}
        </strong>,
      );
    } else {
      const label = match[2] ?? "";
      const href = safeHref(match[3] ?? "");
      if (!href) {
        nodes.push(label);
      } else if (href.startsWith("/")) {
        nodes.push(
          <Link
            key={`${keyPrefix}-link-${key}`}
            href={href}
            className="underline underline-offset-2"
          >
            {label}
          </Link>,
        );
      } else {
        nodes.push(
          <a
            key={`${keyPrefix}-link-${key}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {label}
          </a>,
        );
      }
    }

    key += 1;
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export function parseChatMarkdown(text: string): ReactNode {
  const lines = stripHtml(text).replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (UNORDERED_ITEM.test(line) || ORDERED_ITEM.test(line)) {
      const ordered = ORDERED_ITEM.test(line);
      const items: string[] = [];
      while (index < lines.length) {
        const current = lines[index] ?? "";
        const match = ordered
          ? current.match(ORDERED_ITEM)
          : current.match(UNORDERED_ITEM);
        if (!match?.[1]) break;
        items.push(match[1]);
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={`list-${key}`}
          className={
            ordered
              ? "my-1 list-decimal pl-4 !text-inherit"
              : "my-1 list-disc pl-4 !text-inherit"
          }
        >
          {items.map((item, itemIndex) => (
            <li key={`item-${key}-${itemIndex}`} className="!text-inherit">
              {renderInline(item, `list-${key}-${itemIndex}`)}
            </li>
          ))}
        </ListTag>,
      );
      key += 1;
      continue;
    }

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? "";
      if (
        current.trim() === "" ||
        UNORDERED_ITEM.test(current) ||
        ORDERED_ITEM.test(current)
      ) {
        break;
      }
      paragraph.push(current);
      index += 1;
    }

    blocks.push(
      <p
        key={`p-${key}`}
        className="whitespace-pre-wrap break-words !text-inherit [&:not(:first-child)]:mt-2"
      >
        {renderInline(paragraph.join("\n"), `p-${key}`)}
      </p>,
    );
    key += 1;
  }

  return blocks;
}
