import { RiLoaderLine } from "react-icons/ri";
import Skeleton from "@/components/skeletons/Skeleton";

export interface ChatMessageSkeletonProps {
  message?: string;
}

const ChatMessageSkeleton = ({ message }: ChatMessageSkeletonProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full flex-col items-start gap-1.5 py-2"
    >
      <div
        aria-hidden="true"
        className="flex w-2/3 max-w-[280px] flex-col gap-2 rounded-2xl rounded-bl-sm border border-gray-200 bg-white/95 p-3 dark:border-primary-800/60 dark:bg-primary-900/70"
      >
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      {message && (
        <div className="flex items-center gap-2 px-1 text-xs text-primary-400">
          <span>{message}</span>
          <RiLoaderLine fontSize={15} className="animate-spin" />
        </div>
      )}
      <span className="sr-only">{message}</span>
    </div>
  );
};

export default ChatMessageSkeleton;
