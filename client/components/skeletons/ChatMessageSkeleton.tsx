export interface ChatMessageSkeletonProps {
  message?: string;
}

const ChatMessageSkeleton = ({ message }: ChatMessageSkeletonProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-3 flex w-full items-end gap-2"
    >
      <div className="h-7 w-7 shrink-0" aria-hidden="true" />
      <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3.5 py-2.5 dark:border-primary-800 dark:bg-primary-900">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-gray-400 motion-safe:animate-bounce dark:bg-primary-400 [animation-delay:-0.2s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-gray-400 motion-safe:animate-bounce dark:bg-primary-400 [animation-delay:-0.1s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-gray-400 motion-safe:animate-bounce dark:bg-primary-400" />
        </span>
        {message && (
          <span className="text-xs text-gray-600 dark:text-primary-300">
            {message}
          </span>
        )}
      </div>
      <span className="sr-only">{message}</span>
    </div>
  );
};

export default ChatMessageSkeleton;
