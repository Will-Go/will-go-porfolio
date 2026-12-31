"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export interface CopyActionProps {
  text: string;
  label: string;
  copiedLabel: string;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
  disabled?: boolean;
}

export default function CopyAction({
  text,
  label,
  copiedLabel,
  variant = "outline",
  className,
  disabled = false,
}: CopyActionProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(): Promise<void> {
    if (!text || disabled) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can fail in insecure contexts; keep the button usable.
    }
  }

  return (
    <Button
      type="button"
      variant={
        variant === "primary"
          ? "accent"
          : variant === "ghost"
            ? "ghost"
            : "outline"
      }
      size="xl"
      rounded="xl"
      disabled={disabled || !text}
      onClick={handleCopy}
      className={cn(
        "min-w-11 touch-manipulation",
        copied && "text-emerald-600 dark:text-emerald-400",
        className,
      )}
    >
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Copy className="size-4" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </Button>
  );
}
