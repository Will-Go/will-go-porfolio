"use client";
import { useLocale } from "next-intl";
import Image from "next/image";
import "../styles/tiptap.css";
import { Message as IMessage } from "@/interfaces/IMessage";
import { formatTime, formatDatetime } from "@/utils/dateFormatter";
import { hasChatTable, parseChatMarkdown } from "@/utils/parseChatMarkdown";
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
  const hasTable = hasChatTable(message.content);

  return (
    <div
      className={cn(
        "flex flex-col",
        hasTable && "w-full",
        isUser ? "items-end" : "items-start",
        compact ? "mt-2" : "mt-3",
      )}
    >
      <div
        className={cn(
          "flex min-w-0 items-start gap-2",
          hasTable
            ? isUser
              ? "w-full max-w-[92%] flex-row-reverse"
              : "w-full flex-row"
            : isUser
              ? "max-w-[85%] flex-row-reverse"
              : "max-w-[85%] flex-row",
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
                className="surface-3d-circle h-7 w-7 rounded-full object-cover"
              />
            ) : null}
          </div>
        )}
        <div
          className={cn(
            "tiptap min-w-0 rounded-2xl px-3.5 py-2.5 pb-3 text-sm leading-relaxed",
            hasTable && "min-w-0 flex-1",
            isUser
              ? "surface-3d-accent rounded-br-md bg-accent-500 text-white"
              : "surface-3d-chip rounded-bl-md bg-white text-gray-900 dark:bg-primary-900 dark:text-primary-50",
          )}
        >
          <div
            className={cn(
              "chat-markdown min-w-0 break-words",
              isUser
                ? "chat-markdown-user !text-white"
                : "!text-gray-900 dark:!text-primary-50",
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
            "mt-2 text-[11px] !text-gray-500 dark:!text-primary-400",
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
