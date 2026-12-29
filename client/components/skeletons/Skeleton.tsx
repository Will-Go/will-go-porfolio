import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {}

export default function Skeleton({
  className,
  ...props
}: Readonly<SkeletonProps>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-gray-200 dark:bg-primary-800",
        className,
      )}
      {...props}
    />
  );
}
