"use client";
import { useLocale } from "next-intl";
import Image from "next/image";
import "../styles/tiptap.css";
import { Message as IMessage } from "@/interfaces/IMessage";
import { formatTime, formatDatetime } from "@/utils/dateFormatter";
import { parseChatMarkdown } from "@/utils/parseChatMarkdown";
import { cn } from "@/utils/cn";

export interface MessageProps {
  message: IMessage;
  showAvatar?: boolean;
  showTime?: boolean;
  compact?: boolean;
}

function Message({
  message,
  showAvatar = message.sender === "bot",
  showTime = true,
  compact = false,
}: MessageProps) {
  const locale = useLocale();
  const isUser = message.sender === "user";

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
        >
          <div
            className={cn(
              "break-words",
              isUser ? "!text-white" : "!text-gray-900 dark:!text-primary-50",
            )}
          >
            {parseChatMarkdown(message.content)}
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
