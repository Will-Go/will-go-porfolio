"use client";
import { useId } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

const SORT_OPTIONS = ["default", "newest", "oldest"] as const;

export type SkillsSortOrder = (typeof SORT_OPTIONS)[number];

export function getSkillsOrderBy(order: SkillsSortOrder) {
  if (order === "default") return undefined;
  return { column: "started_at", ascending: order === "oldest" };
}

export interface SkillsSortOptionsProps {
  value: SkillsSortOrder;
  onChange: (value: SkillsSortOrder) => void;
}

export default function SkillsSortOptions({
  value,
  onChange,
}: SkillsSortOptionsProps) {
  const t = useTranslations("skills");
  const labelId = useId();

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
    >
      <span
        id={labelId}
        className="w-full text-center text-sm font-medium sm:mr-1 sm:w-auto text-gray-800 dark:text-primary-200"
      >
        {t("sortOrder")}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {SORT_OPTIONS.map((option) => (
          <Button
            key={option}
            type="button"
            variant={value === option ? "accent" : "outline"}
            size="xl"
            rounded="pill"
            onClick={() => onChange(option)}
            aria-pressed={value === option}
            className="min-w-11 px-3 sm:px-4"
          >
            {t(`sortOptions.${option}`)}
          </Button>
        ))}
      </div>
    </div>
  );
}
