"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/utils/cn";
import { IoCheckmark, IoCopy } from "react-icons/io5";

interface CopyTextProps {
  text: string;
  tooltipText?: string;
  className?: string;
}

export default function CopyText({
  text,
  tooltipText,
  className,
}: CopyTextProps) {
  const t = useTranslations("common");
  const [isCopied, setIsCopied] = useState(false);
  const copyLabel = tooltipText ?? t("copy");
  const copiedLabel = t("copied");

  const handleCopy = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ): Promise<void> => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
    } catch {}
  };

  return (
    <Tooltip content={isCopied ? copiedLabel : copyLabel}>
      <Button
        size="iconLg"
        variant="outline"
        rounded="full"
        aria-label={isCopied ? copiedLabel : copyLabel}
        onClick={handleCopy}
        className={cn(
          "transition-colors duration-200",
          isCopied
            ? "text-green-500 hover:text-green-600 dark:text-green-400 dark:hover:text-green-500"
            : "text-gray-500 dark:text-primary-400 hover:text-accent-600 dark:hover:text-accent-400",
          className,
        )}
      >
        {isCopied ? (
          <IoCheckmark className="size-4" />
        ) : (
          <IoCopy className="size-4" />
        )}
      </Button>
    </Tooltip>
  );
}
