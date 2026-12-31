"use client";
//NOTE: This component is used to display text with a "see more" button if the text is too long
//NOTE: The text will be displayed with a maximum of 3 lines, if the text is longer than that, a "see more" button will be displayed
import React, { useRef, useState, useEffect, useId } from "react";
import { useTranslations } from "next-intl";

//UTILS
import { Button } from "@/components/ui/button";
import { cn } from "../utils/cn";

export interface TextDisplayerProps {
  text: string;
  className?: string;
  numClamp?: number;
  /** Collapses the text and locks the toggle, e.g. on inactive slides. */
  disabled?: boolean;
}

export default function TextDisplayer({
  text,
  className,
  numClamp = 3,
  disabled = false,
}: TextDisplayerProps) {
  const t = useTranslations();
  const textId = useId();
  const typographyRef = useRef<HTMLParagraphElement | null>(null);

  const [seeMore, setSeeMore] = useState(false);
  const [isOverflowed, setIsOverflowed] = useState(false);
  const expanded = seeMore && !disabled;

  useEffect(() => {
    if (disabled) setSeeMore(false);
  }, [disabled]);

  useEffect(() => {
    const element = typographyRef.current;
    if (!element || expanded) return;

    const measure = () =>
      setIsOverflowed(element.scrollHeight > element.clientHeight + 1);

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, numClamp, expanded]);

  return (
    <>
      <p
        id={textId}
        ref={typographyRef}
        className={cn("", className)}
        style={{
          overflow: "hidden",
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: expanded ? "none" : numClamp,
        }}
      >
        {text}
      </p>
      {isOverflowed && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          rounded="pill"
          onClick={() => setSeeMore(!seeMore)}
          disabled={disabled}
          aria-expanded={expanded}
          aria-controls={textId}
          className="mt-1 min-w-11"
        >
          {expanded ? t("common.seeLess") : t("common.seeMore")}
        </Button>
      )}
    </>
  );
}
