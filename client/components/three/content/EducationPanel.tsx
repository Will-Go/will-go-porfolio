"use client";

import { useTranslations } from "next-intl";

export function EducationPanel() {
  const t = useTranslations();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-accent-500" />
        <h2 className="text-xl font-bold text-white">{t("education.title")}</h2>
      </div>
      <p className="text-xs text-gray-400">{t("education.subtitle")}</p>
      <div className="surface-3d p-3 pb-4 rounded-xl bg-white/5 space-y-2">
        <div>
          <p className="text-sm font-semibold text-white">
            {t("education.university")}
          </p>
          <p className="text-xs text-accent-200">{t("education.degree")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="surface-3d-chip px-2 py-0.5 pb-1 rounded bg-white/5 text-xs text-gray-300">
            📅 {t("education.period")}
          </span>
          <span className="surface-3d-chip px-2 py-0.5 pb-1 rounded bg-white/5 text-xs text-gray-300">
            📍 {t("education.location")}
          </span>
          <span className="surface-3d-chip px-2 py-0.5 pb-1 rounded bg-green-500/10 text-xs text-green-400">
            ✓ {t("education.progress")}
          </span>
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold text-accent-200 uppercase tracking-wider mb-2">
          {t("education.focusLabel")}
        </p>
        <div className="flex flex-wrap gap-2">
          {(t.raw("education.focus") as string[]).map((f: string) => (
            <span
              key={f}
              className="surface-3d-chip px-2 py-0.5 pb-1 text-xs bg-accent-500/5 rounded-full text-gray-300"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
