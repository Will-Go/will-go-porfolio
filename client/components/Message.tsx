"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import Image from "next/image";
import "../styles/tiptap.css";
import { Message as IMessage } from "@/interfaces/IMessage";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { formatTime, formatDatetime } from "@/utils/dateFormatter";
import { parseChatMarkdown } from "@/utils/parseChatMarkdown";
import {
  countChatWords,
  revealChatWords,
  wordRevealDelay,
} from "@/utils/revealChatWords";
import { cn } from "@/utils/cn";

export interface MessageProps {
  message: IMessage;
  showAvatar?: boolean;
  showTime?: boolean;
  compact?: boolean;
  reveal?: boolean;
  onRevealWord?: () => void;
  onRevealEnd?: () => void;
}

function Message({
  message,
  showAvatar = message.sender === "bot",
  showTime = true,
  compact = false,
  reveal = false,
  onRevealWord,
  onRevealEnd,
}: MessageProps) {
  const locale = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isUser = message.sender === "user";
  const wordCount = countChatWords(message.content);
  const shouldReveal =
    reveal && !isUser && !prefersReducedMotion && wordCount > 0;
  const [shownWords, setShownWords] = useState(shouldReveal ? 1 : wordCount);
  const revealing = shouldReveal && shownWords < wordCount;
  const onRevealWordRef = useRef(onRevealWord);
  const onRevealEndRef = useRef(onRevealEnd);
  onRevealWordRef.current = onRevealWord;
  onRevealEndRef.current = onRevealEnd;

  useEffect(() => {
    if (!shouldReveal) {
      setShownWords(wordCount);
      return;
    }
    setShownWords(1);
  }, [message.id, shouldReveal, wordCount]);

  useEffect(() => {
    if (!revealing) return;
    const delay = wordRevealDelay(message.content, shownWords - 1);
    const timer = window.setTimeout(() => {
      setShownWords((count) => Math.min(wordCount, count + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [message.content, revealing, shownWords, wordCount]);

  useEffect(() => {
    if (!shouldReveal) return;
    onRevealWordRef.current?.();
    if (shownWords >= wordCount) onRevealEndRef.current?.();
  }, [shouldReveal, shownWords, wordCount]);

  const visibleText = revealing
    ? revealChatWords(message.content, shownWords)
    : message.content;

  const finishReveal = () => {
    if (!revealing) return;
    setShownWords(wordCount);
  };

  return (
    <div
      className={cn(
        "flex flex-col",
        isUser ? "items-end" : "items-start",
        compact ? "mt-1" : "mt-3",
      )}
    >
      <div
        className={cn(
          "flex max-w-[85%] items-start gap-2",
          isUser ? "flex-row-reverse" : "flex-row",
        )}
      >
        {!isUser && (
          <div className="mb-0.5 h-7 w-7 shrink-0">
            {showAvatar ? (
              <Image
                src="/Wilson.png"
                alt="Wilson"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover"
              />
            ) : null}
          </div>
        )}
        <div
          className={cn(
            "tiptap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
            isUser
              ? "rounded-br-md bg-accent-500 text-white"
              : "rounded-bl-md border border-gray-200 bg-white text-gray-900 dark:border-primary-800 dark:bg-primary-900 dark:text-primary-50",
          )}
          data-chat-revealing={revealing ? "true" : undefined}
          onClick={revealing ? finishReveal : undefined}
        >
          <div
            className={cn(
              "break-words",
              isUser ? "!text-white" : "!text-gray-900 dark:!text-primary-50",
            )}
          >
            {revealing ? (
              <>
                <span aria-hidden="true">{parseChatMarkdown(visibleText)}</span>
                <span className="sr-only">
                  {parseChatMarkdown(message.content)}
                </span>
              </>
            ) : (
              parseChatMarkdown(message.content)
            )}
          </div>
        </div>
      </div>
      {showTime && (
        <p
          title={formatDatetime(message.created_at, locale)}
          className={cn(
            "mt-1 text-[11px] !text-gray-500 dark:!text-primary-400",
            isUser ? "pr-1" : "pl-9",
          )}
        >
          {formatTime(message.created_at, locale)}
        </p>
      )}
    </div>
  );
}

export default Message;
