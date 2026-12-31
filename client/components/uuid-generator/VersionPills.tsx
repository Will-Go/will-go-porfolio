"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { UUID_VERSIONS, type UuidVersionId } from "@/lib/uuid";
import { cn } from "@/utils/cn";

export interface VersionPillsProps {
  value: UuidVersionId;
  onChange: (value: UuidVersionId) => void;
  label: string;
  getName: (id: UuidVersionId) => string;
}

export default function VersionPills({
  value,
  onChange,
  label,
  getName,
}: VersionPillsProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function focusAt(index: number): void {
    const next = (index + UUID_VERSIONS.length) % UUID_VERSIONS.length;
    onChange(UUID_VERSIONS[next].id);
    buttonRefs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:snap-none"
    >
      {UUID_VERSIONS.map((item, index) => {
        const active = item.id === value;
        return (
          <Button
            key={item.id}
            ref={(node) => {
              buttonRefs.current[index] = node;
            }}
            type="button"
            variant={active ? "accent" : "outline"}
            size="xl"
            rounded="pill"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-testid={`uuid-version-${item.id}`}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                focusAt(index + 1);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                focusAt(index - 1);
              }
            }}
            className={cn(
              "snap-start shrink-0 touch-manipulation font-semibold",
            )}
          >
            {getName(item.id)}
          </Button>
        );
      })}
    </div>
  );
}
