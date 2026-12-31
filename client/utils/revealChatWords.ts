const WORD_PATTERN = /\S+/g;

function stripHtml(content: string) {
  return content.replace(/<\/?[a-z][^>]*>/gi, "");
}

export function countChatWords(text: string): number {
  return stripHtml(text).match(WORD_PATTERN)?.length ?? 0;
}

function closeOpenMarkup(prefix: string): string {
  let next = prefix;
  const boldMarks = next.match(/\*\*/g)?.length ?? 0;
  if (boldMarks % 2 === 1) next += "**";

  const openLink = next.lastIndexOf("[");
  const closeLink = next.lastIndexOf("]");
  if (openLink > closeLink) {
    next += "]";
  }

  const openHref = next.lastIndexOf("](");
  if (openHref !== -1 && next.indexOf(")", openHref) === -1) {
    // Drop an unfinished URL so the label stays readable.
    next = next.slice(0, openHref + 1);
  }

  return next;
}

/** Prefix of a chat reply that ends on a whole word, with markdown left readable. */
export function revealChatWords(text: string, wordCount: number): string {
  if (wordCount <= 0) return "";
  const source = stripHtml(text);
  let seen = 0;
  let end = 0;
  for (const match of source.matchAll(WORD_PATTERN)) {
    seen += 1;
    end = (match.index ?? 0) + match[0].length;
    if (seen >= wordCount) break;
  }
  if (seen === 0) return "";
  if (seen < wordCount || end >= source.length) return source;
  return closeOpenMarkup(source.slice(0, end));
}

export function wordRevealDelay(text: string, wordIndex: number): number {
  const words = stripHtml(text).match(WORD_PATTERN) ?? [];
  const word = words[wordIndex] ?? "";
  const pause = /[.!?…]["')\]]*$/.test(word) ? 140 : 0;
  return 68 + pause;
}
