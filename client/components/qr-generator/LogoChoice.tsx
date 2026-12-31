"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export interface LogoChoiceProps {
  selected: boolean;
  onClick: () => void;
  label: string;
  testId: string;
  children: ReactNode;
}

export default function LogoChoice({
  selected,
  onClick,
  label,
  testId,
  children,
}: LogoChoiceProps) {
  return (
    <Button
      type="button"
      variant={selected ? "accent" : "outline"}
      rounded="xl"
      data-testid={testId}
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      className="size-16"
    >
      {children}
    </Button>
  );
}
