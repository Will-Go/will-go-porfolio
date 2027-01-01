"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/utils/cn";
import { LABEL_CLASS } from "@/components/qr-generator/styles";
import { useQrGeneratorStore } from "@/stores/useQrGeneratorStore";

export default function ContentFields() {
  const t = useTranslations("qrTool");
  const type = useQrGeneratorStore((state) => state.contentType);
  const form = useQrGeneratorStore((state) => state.form);
  const patchForm = useQrGeneratorStore((state) => state.patchForm);
  const fieldClass = cn(
    "surface-3d w-full rounded-xl bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400",
    "focus:outline-none focus:ring-2 focus:ring-accent-500",
    "dark:bg-primary-950/50 dark:text-primary-100 dark:placeholder-primary-500",
  );

  if (type === "text") {
    return (
      <>
        <label className={LABEL_CLASS} htmlFor="qr-text">
          {t("fields.text")}
        </label>
        <textarea
          id="qr-text"
          rows={5}
          maxLength={1000}
          value={form.text}
          onChange={(event) => patchForm("text", event.target.value)}
          placeholder={t("placeholders.text")}
          className={cn(fieldClass, "min-h-30 resize-y")}
        />
        <p className="text-sm text-gray-600 dark:text-primary-300">
          {t("textCount", { count: form.text.length })}
        </p>
      </>
    );
  }

  return (
    <>
      <label className={LABEL_CLASS} htmlFor="qr-url">
        {t("fields.websiteUrl")}
      </label>
      <input
        id="qr-url"
        type="url"
        inputMode="url"
        autoComplete="url"
        value={form.url}
        onChange={(event) => patchForm("url", event.target.value)}
        placeholder={t("placeholders.websiteUrl")}
        className={cn(fieldClass, "min-h-11")}
      />
      <p className="text-sm text-gray-600 dark:text-primary-300">
        {t("autoGenerate")}
      </p>
    </>
  );
}
