"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { FaExclamationTriangle } from "react-icons/fa";

export interface ProjectsFetchErrorProps {
  onRetry: () => void;
  className?: string;
}

export default function ProjectsFetchError({
  onRetry,
  className,
}: ProjectsFetchErrorProps) {
  const t = useTranslations("projects");

  return (
    <div
      role="alert"
      className={cn(
        "flex w-full max-w-2xl flex-col items-center gap-3 rounded-xl border border-red-300 bg-white px-4 py-3 text-center sm:flex-row sm:text-left dark:border-red-500/40 dark:bg-primary-900",
        className,
      )}
    >
      <FaExclamationTriangle
        aria-hidden
        className="shrink-0 text-xl text-red-600 dark:text-red-400"
      />
      <div className="flex-1">
        <p className="font-semibold text-gray-900 dark:text-primary-100">
          {t("error")}
        </p>
        <p className="mt-0.5 text-sm text-gray-800 dark:text-primary-200">
          {t("errorDetail")}
        </p>
      </div>
      <Button
        type="button"
        variant="accent"
        size="xl"
        rounded="pill"
        onClick={onRetry}
        className="shrink-0"
      >
        {t("retry")}
      </Button>
    </div>
  );
}
