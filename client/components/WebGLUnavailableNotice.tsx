"use client";

import { useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Dialog from "@/components/Dialog";
import { Button } from "@/components/ui/button";
import { getGraphicsSettingsTarget } from "@/utils/graphicsSettings";
import { FaExclamationTriangle } from "react-icons/fa";

export default function WebGLUnavailableNotice() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [settingsUrl, setSettingsUrl] = useState<string | null>(null);
  const [browser, setBrowser] = useState<
    "chrome" | "edge" | "firefox" | "safari" | "other" | null
  >(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  useLayoutEffect(() => {
    const target = getGraphicsSettingsTarget(navigator.userAgent);
    setBrowser(target.browser);
    setSettingsUrl(target.settingsUrl);
  }, []);

  const copySettingsUrl = async () => {
    if (!settingsUrl) return;
    try {
      await navigator.clipboard.writeText(settingsUrl);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  const steps =
    browser === null
      ? []
      : browser === "firefox"
        ? [
            t("home.webglGuide.firefoxStep1", {
              url: settingsUrl ?? "about:preferences",
            }),
            t("home.webglGuide.firefoxStep2"),
            t("home.webglGuide.firefoxStep3"),
          ]
        : browser === "safari" || browser === "other"
          ? [
              t("home.webglGuide.restartStep1"),
              t("home.webglGuide.restartStep2"),
            ]
          : [
              t("home.webglGuide.chromeStep1", {
                url: settingsUrl ?? "chrome://settings/system",
              }),
              t("home.webglGuide.chromeStep2"),
              t("home.webglGuide.chromeStep3"),
            ];

  const detailsLabel = t("home.webglGuide.openDetails");

  return (
    <Dialog
      isOpen={open}
      setIsOpen={setOpen}
      size="lg"
      title={t("home.webglGuide.title")}
      description={t("home.webglUnavailable")}
      trigger={
        <Button
          type="button"
          variant="outline"
          size="xl"
          rounded="xl"
          className="fixed top-28 right-4 z-30 px-3 text-xs"
          title={detailsLabel}
          aria-label={detailsLabel}
        >
          <FaExclamationTriangle className="text-amber-600 dark:text-amber-300" />
          <span className="hidden sm:inline">{t("home.view3d")}</span>
        </Button>
      }
    >
      <div className="flex flex-col gap-3 pb-1 text-left text-sm text-gray-800 dark:text-gray-100">
        <div className="flex flex-wrap gap-2 pb-1">
          {settingsUrl && (
            <Button
              type="button"
              variant="default"
              size="xl"
              rounded="xl"
              onClick={() => void copySettingsUrl()}
            >
              {copied
                ? t("home.webglGuide.copied")
                : t("home.webglGuide.copySettings")}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="xl"
            rounded="xl"
            onClick={() => window.location.reload()}
          >
            {t("home.webglGuide.reload")}
          </Button>
        </div>

        <p
          className="text-xs text-gray-600 dark:text-gray-300"
          aria-live="polite"
        >
          {copied && settingsUrl
            ? t("home.webglGuide.copiedHint", { url: settingsUrl })
            : copyFailed && settingsUrl
              ? t("home.webglGuide.copyFailed", { url: settingsUrl })
              : settingsUrl
                ? t("home.webglGuide.copyHint")
                : t("home.webglGuide.noSettingsPage")}
        </p>

        <div>
          <p className="mb-1.5 text-xs font-medium tracking-wide text-gray-700 uppercase dark:text-gray-200">
            {t("home.webglGuide.stepsLabel")}
          </p>
          <ol className="list-decimal space-y-1.5 pl-5">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </Dialog>
  );
}
