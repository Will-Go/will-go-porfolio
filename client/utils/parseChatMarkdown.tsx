import type { ReactNode } from "react";
import Link from "next/link";

const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
const UNORDERED_ITEM = /^\s*[-*]\s+(.+)$/;
const ORDERED_ITEM = /^\s*\d+\.\s+(.+)$/;
const TABLE_SEPARATOR_CELL = /^:?-{3,}:?$/;

type TableAlign = "left" | "center" | "right";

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

function splitTableRow(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return null;

  let body = trimmed;
  if (body.startsWith("|")) body = body.slice(1);
  if (body.endsWith("|") && !body.endsWith("\\|")) body = body.slice(0, -1);

  const cells: string[] = [];
  let current = "";
  for (let index = 0; index < body.length; index += 1) {
    const char = body[index];
    if (char === "\\" && body[index + 1] === "|") {
      current += "|";
      index += 1;
      continue;
    }
    if (char === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells.length > 0 ? cells : null;
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line);
  if (!cells || cells.length === 0) return false;
  return cells.every((cell) =>
    TABLE_SEPARATOR_CELL.test(cell.replace(/\s/g, "")),
  );
}

function tableAlign(cell: string): TableAlign {
  const compact = cell.replace(/\s/g, "");
  const left = compact.startsWith(":");
  const right = compact.endsWith(":");
  if (left && right) return "center";
  if (right) return "right";
  return "left";
}

export function hasChatTable(text: string): boolean {
  const lines = stripHtml(text).replace(/\r\n/g, "\n").split("\n");
  return lines.some((_, index) => isTableStart(lines, index));
}

function isTableStart(lines: string[], index: number): boolean {
  const header = splitTableRow(lines[index] ?? "");
  const separator = splitTableRow(lines[index + 1] ?? "");
  return Boolean(
    header &&
    separator &&
    isTableSeparator(lines[index + 1] ?? "") &&
    separator.length === header.length,
  );
}

function alignClass(align: TableAlign): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function renderTable(
  header: string[],
  aligns: TableAlign[],
  rows: string[][],
  key: number,
): ReactNode {
  return (
    <div
      key={`table-${key}`}
      className="surface-3d my-2 max-w-full min-w-0 rounded-lg bg-current/5 pb-1"
    >
      <div
        data-lenis-prevent
        className="max-w-full min-w-0 overflow-x-auto [scrollbar-width:thin]"
      >
        <table className="w-full table-fixed border-collapse text-[13px] leading-snug !text-inherit">
          <thead>
            <tr>
              {header.map((cell, cellIndex) => (
                <th
                  key={`th-${key}-${cellIndex}`}
                  scope="col"
                  className={`border border-current/25 bg-current/10 px-2 py-1.5 align-top font-semibold break-words !text-inherit ${alignClass(aligns[cellIndex] ?? "left")}`}
                >
                  {renderInline(cell, `th-${key}-${cellIndex}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={`tr-${key}-${rowIndex}`}>
                {header.map((_, cellIndex) => (
                  <td
                    key={`td-${key}-${rowIndex}-${cellIndex}`}
                    className={`border border-current/25 px-2 py-1.5 align-top break-words !text-inherit ${alignClass(aligns[cellIndex] ?? "left")}`}
                  >
                    {renderInline(
                      row[cellIndex] ?? "",
                      `td-${key}-${rowIndex}-${cellIndex}`,
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function parseChatMarkdown(text: string): ReactNode {
  const lines = stripHtml(text).replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (isTableStart(lines, index)) {
      const header = splitTableRow(line) ?? [];
      const aligns = (splitTableRow(lines[index + 1] ?? "") ?? []).map(
        tableAlign,
      );
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length) {
        const current = lines[index] ?? "";
        if (current.trim() === "") break;
        const cells = splitTableRow(current);
        if (!cells) break;
        rows.push(cells);
        index += 1;
      }
      blocks.push(renderTable(header, aligns, rows, key));
      key += 1;
      continue;
    }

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
        ORDERED_ITEM.test(current) ||
        isTableStart(lines, index)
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
