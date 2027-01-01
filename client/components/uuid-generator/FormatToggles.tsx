"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_UUID_FORMAT,
  isGuidStyle,
  type IUuidFormatOptions,
  type UuidBulkSeparator,
} from "@/lib/uuid";

export interface FormatTogglesProps {
  value: IUuidFormatOptions;
  onChange: (value: IUuidFormatOptions) => void;
  separator: UuidBulkSeparator;
  onSeparatorChange: (value: UuidBulkSeparator) => void;
  showSeparator: boolean;
  labels: {
    title: string;
    uppercase: string;
    hyphens: string;
    braces: string;
    urn: string;
    guidPreset: string;
    separator: string;
    newline: string;
    comma: string;
  };
}

interface IToggleItem {
  key: keyof IUuidFormatOptions;
  label: string;
}

export default function FormatToggles({
  value,
  onChange,
  separator,
  onSeparatorChange,
  showSeparator,
  labels,
}: FormatTogglesProps) {
  const toggles: IToggleItem[] = [
    { key: "uppercase", label: labels.uppercase },
    { key: "hyphens", label: labels.hyphens },
    { key: "braces", label: labels.braces },
    { key: "urn", label: labels.urn },
  ];
  const guidActive = isGuidStyle(value);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 pb-2">
        <p className="text-sm font-semibold tracking-[0.14em] uppercase text-gray-500 dark:text-primary-400">
          {labels.title}
        </p>
        <Button
          type="button"
          variant={guidActive ? "accent" : "outline"}
          size="xl"
          rounded="pill"
          aria-pressed={guidActive}
          onClick={() =>
            onChange(
              guidActive
                ? DEFAULT_UUID_FORMAT
                : {
                    uppercase: true,
                    hyphens: true,
                    braces: true,
                    urn: false,
                  },
            )
          }
          className="px-3 text-xs font-semibold touch-manipulation"
        >
          {labels.guidPreset}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
        {toggles.map((item) => (
          <label
            key={item.key}
            htmlFor={`uuid-format-${item.key}`}
            className="flex items-center justify-between gap-3 min-h-11 px-3 rounded-xl cursor-pointer"
          >
            <span className="text-sm font-medium text-gray-800 dark:text-primary-200">
              {item.label}
            </span>
            <Switch
              id={`uuid-format-${item.key}`}
              checked={value[item.key]}
              onCheckedChange={(checked) =>
                onChange({ ...value, [item.key]: checked })
              }
              className="data-[state=checked]:bg-accent-500"
            />
          </label>
        ))}
      </div>

      {showSeparator && (
        <fieldset className="pt-2">
          <legend className="text-sm font-medium text-gray-800 dark:text-primary-200 mb-2">
            {labels.separator}
          </legend>
          <div className="flex gap-3 pb-2">
            {(
              [
                ["newline", labels.newline],
                ["comma", labels.comma],
              ] as const
            ).map(([id, optionLabel]) => {
              const active = separator === id;
              return (
                <Button
                  key={id}
                  type="button"
                  variant={active ? "accent" : "outline"}
                  size="xl"
                  rounded="pill"
                  aria-pressed={active}
                  onClick={() => onSeparatorChange(id)}
                  className="touch-manipulation"
                >
                  {optionLabel}
                </Button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
