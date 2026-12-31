"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type QRCodeStyling from "qr-code-styling";
import { useTranslations } from "next-intl";
import AppPageHeader from "@/components/apps/AppPageHeader";
import { APP_PAGE, APP_SURFACE } from "@/components/apps/appStyles";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import ContentFields from "@/components/qr-generator/ContentFields";
import EmptyQrMark from "@/components/qr-generator/EmptyQrMark";
import FrameShell from "@/components/qr-generator/FrameShell";
import FrameTabContent from "@/components/qr-generator/FrameTabContent";
import LogoTabContent from "@/components/qr-generator/LogoTabContent";
import StyleTabContent from "@/components/qr-generator/StyleTabContent";
import { useDebounce } from "@/hooks/debounce";
import { cn } from "@/utils/cn";
import {
  buildQrPayload,
  hasQrPayload,
  type QrContentType,
} from "@/lib/qr/buildPayload";
import { composeFramedImage, triggerBlobDownload } from "@/lib/qr/frames";
import {
  buildQrOptions,
  EXPORT_QR_SIZE,
  PREVIEW_QR_SIZE,
  QR_SHAPE_PRESETS,
  resolveLogoSrc,
} from "@/lib/qr/styling";
import {
  type QrDesignTab,
  useQrGeneratorStore,
} from "@/stores/useQrGeneratorStore";
import { FaChevronDown, FaDownload, FaFont, FaGlobe } from "react-icons/fa";

type DownloadFormat = "png" | "jpeg" | "svg";

export default function QrGenerator() {
  const t = useTranslations("qrTool");
  const contentType = useQrGeneratorStore((state) => state.contentType);
  const form = useQrGeneratorStore((state) => state.form);
  const frame = useQrGeneratorStore((state) => state.frame);
  const logoPreset = useQrGeneratorStore((state) => state.logoPreset);
  const customLogo = useQrGeneratorStore((state) => state.customLogo);
  const shapeId = useQrGeneratorStore((state) => state.shapeId);
  const fgColor = useQrGeneratorStore((state) => state.fgColor);
  const bgColor = useQrGeneratorStore((state) => state.bgColor);
  const designTab = useQrGeneratorStore((state) => state.designTab);
  const setContentType = useQrGeneratorStore((state) => state.setContentType);
  const setDesignTab = useQrGeneratorStore((state) => state.setDesignTab);

  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>("png");
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const mountRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<QRCodeStyling | null>(null);
  const formatMenuRef = useRef<HTMLDivElement>(null);

  const shape = useMemo(
    () =>
      QR_SHAPE_PRESETS.find((item) => item.id === shapeId) ??
      QR_SHAPE_PRESETS[0],
    [shapeId],
  );

  const payload = useMemo(
    () => buildQrPayload(contentType, form),
    [contentType, form],
  );
  const canGenerate = hasQrPayload(contentType, form);
  const debouncedPayload = useDebounce(payload, 160);
  const scanLabel = t("scanMe");
  const logoSrc = useMemo(
    () =>
      resolveLogoSrc({
        preset: logoPreset,
        customSrc: customLogo,
        color: fgColor,
        scanLabel,
      }),
    [logoPreset, customLogo, fgColor, scanLabel],
  );

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (
        formatMenuRef.current &&
        !formatMenuRef.current.contains(event.target as Node)
      ) {
        setFormatMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    if (!canGenerate || !debouncedPayload) return;

    let cancelled = false;
    const options = buildQrOptions({
      data: debouncedPayload,
      size: PREVIEW_QR_SIZE,
      fgColor,
      bgColor,
      shape,
      image: logoSrc,
    });

    const sync = async () => {
      if (!instanceRef.current) {
        const mod = await import("qr-code-styling");
        if (cancelled || !mountRef.current) return;
        const QRCodeStylingCtor = mod.default;
        mountRef.current.innerHTML = "";
        instanceRef.current = new QRCodeStylingCtor(options);
        instanceRef.current.append(mountRef.current);
        return;
      }
      instanceRef.current.update(options);
      if (mountRef.current && mountRef.current.childElementCount === 0) {
        instanceRef.current.append(mountRef.current);
      }
    };

    void sync();
    return () => {
      cancelled = true;
    };
  }, [bgColor, canGenerate, debouncedPayload, fgColor, logoSrc, shape]);

  const handleDownload = async (format: DownloadFormat) => {
    if (!canGenerate || !debouncedPayload) return;
    setIsDownloading(true);
    setDownloadError("");
    setFormatMenuOpen(false);
    try {
      const mod = await import("qr-code-styling");
      const exportQr = new mod.default(
        buildQrOptions({
          data: debouncedPayload,
          size: EXPORT_QR_SIZE,
          fgColor,
          bgColor,
          shape,
          image: logoSrc,
        }),
      );
      const caption = t("scanMe");
      if (format === "svg") {
        const raw = await exportQr.getRawData("svg");
        if (!(raw instanceof Blob)) throw new Error(t("downloadFailed"));
        triggerBlobDownload(raw, "qr-code.svg");
        return;
      }
      const raw = await exportQr.getRawData("png");
      if (!(raw instanceof Blob)) throw new Error(t("downloadFailed"));
      const framed = await composeFramedImage(
        raw,
        frame,
        format,
        caption,
        fgColor,
      );
      const ext = format === "jpeg" ? "jpg" : "png";
      triggerBlobDownload(framed, `qr-code.${ext}`);
    } catch {
      setDownloadError(t("downloadFailed"));
    } finally {
      setIsDownloading(false);
    }
  };

  const types: {
    id: QrContentType;
    label: string;
    icon: ReactNode;
  }[] = [
    { id: "website", label: t("types.website"), icon: <FaGlobe /> },
    { id: "text", label: t("types.text"), icon: <FaFont /> },
  ];

  const designTabs: {
    id: QrDesignTab;
    label: string;
  }[] = [
    { id: "frame", label: t("tabs.frame") },
    { id: "logo", label: t("tabs.logo") },
    { id: "style", label: t("tabs.style") },
  ];

  const downloadLabel =
    downloadFormat === "jpeg"
      ? t("downloadJpg")
      : downloadFormat === "svg"
        ? t("downloadSvg")
        : t("downloadPng");

  return (
    <div className={APP_PAGE}>
      <div className="max-w-6xl mx-auto space-y-8">
        <Reveal animationType="slideDown" duration={0.8} easing="backOut">
          <AppPageHeader title={t("title")} description={t("subtitle")} />
        </Reveal>

        <Reveal animationType="fadeUp" delay={0.15} duration={0.8}>
          <div className={cn(APP_SURFACE, "overflow-hidden")}>
            <div className="border-b border-gray-200 px-2 py-2 overflow-x-auto dark:border-white/10">
              <div className="flex items-center gap-1 min-w-max">
                {types.map((item) => {
                  const active = contentType === item.id;
                  return (
                    <Button
                      key={item.id}
                      type="button"
                      variant={active ? "accent" : "outline"}
                      size="xl"
                      rounded="pill"
                      data-testid={`qr-type-${item.id}`}
                      aria-pressed={active}
                      onClick={() => setContentType(item.id)}
                      className="px-3.5"
                    >
                      <span className="text-sm">{item.icon}</span>
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 p-4 md:p-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="order-1 min-w-0 rounded-xl border border-gray-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-transparent md:px-6 lg:col-start-1 lg:row-start-1">
                <div className="space-y-3">
                  <ContentFields />
                </div>
              </div>

              <aside className="order-2 flex h-fit flex-col items-center gap-3 py-1 md:gap-6 md:py-2 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <div
                  data-testid="qr-preview"
                  className="flex min-h-[168px] w-[168px] items-center justify-center md:min-h-[240px] md:w-[240px]"
                  aria-live="polite"
                >
                  {canGenerate ? (
                    <FrameShell frame={frame} caption={t("scanMe")}>
                      <div
                        ref={mountRef}
                        className="[&_canvas]:block [&_canvas]:h-[168px] [&_canvas]:w-[168px] md:[&_canvas]:h-[240px] md:[&_canvas]:w-[240px]"
                      />
                    </FrameShell>
                  ) : (
                    <div className="flex size-[168px] items-center justify-center rounded-xl border border-gray-200 bg-gray-50 md:size-[220px] dark:border-white/10 dark:bg-white/[0.03]">
                      <div
                        className="size-[128px] opacity-40 md:size-[180px]"
                        aria-hidden="true"
                      >
                        <EmptyQrMark />
                      </div>
                    </div>
                  )}
                </div>

                <div
                  ref={formatMenuRef}
                  className="relative w-full max-w-[168px] md:max-w-[240px]"
                >
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="xl"
                      rounded="xl"
                      disabled={!canGenerate || isDownloading}
                      onClick={() => handleDownload(downloadFormat)}
                      className="flex-1 rounded-r-none"
                    >
                      <FaDownload />
                      {isDownloading ? t("downloading") : downloadLabel}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="iconLg"
                      rounded="xl"
                      aria-label={t("downloadFormats")}
                      aria-expanded={formatMenuOpen}
                      disabled={!canGenerate || isDownloading}
                      onClick={() => setFormatMenuOpen((open) => !open)}
                      className="rounded-l-none"
                    >
                      <FaChevronDown className="mx-auto" />
                    </Button>
                  </div>
                  {formatMenuOpen && (
                    <div className="absolute left-0 right-0 z-10 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-primary-950">
                      {(
                        [
                          ["png", t("downloadPng")],
                          ["jpeg", t("downloadJpg")],
                          ["svg", t("downloadSvg")],
                        ] as const
                      ).map(([id, label]) => (
                        <Button
                          key={id}
                          type="button"
                          variant="outline"
                          size="sm"
                          rounded="lg"
                          onClick={() => {
                            setDownloadFormat(id);
                            void handleDownload(id);
                          }}
                          className="w-full justify-start px-4"
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
                {!canGenerate && (
                  <p className="text-center text-sm text-gray-500 dark:text-primary-500 max-w-[240px]">
                    {t("emptyHint")}
                  </p>
                )}
                {downloadError && (
                  <p className="text-center text-sm text-red-500">
                    {downloadError}
                  </p>
                )}
              </aside>

              <div className="order-3 min-w-0 lg:col-start-1 lg:row-start-2">
                <Accordion type="single" collapsible defaultValue="design">
                  <AccordionItem
                    value="design"
                    className="rounded-xl border border-gray-200 bg-white px-5 last:border-b last:border-gray-200 dark:border-white/10 dark:last:border-white/10 dark:bg-transparent md:px-6"
                  >
                    <AccordionTrigger
                      data-testid="qr-accordion-design"
                      className="py-5 text-sm font-semibold tracking-wide text-gray-950 hover:no-underline dark:text-white"
                    >
                      {t("design")}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5">
                      <div className="flex items-center gap-6 border-b border-gray-200 dark:border-primary-800">
                        {designTabs.map((tab) => (
                          <Button
                            key={tab.id}
                            type="button"
                            variant={
                              designTab === tab.id ? "accent" : "outline"
                            }
                            size="xl"
                            rounded="pill"
                            data-testid={`qr-design-tab-${tab.id}`}
                            aria-pressed={designTab === tab.id}
                            onClick={() => setDesignTab(tab.id)}
                          >
                            {tab.label}
                          </Button>
                        ))}
                      </div>

                      <div className="pt-5">
                        {designTab === "frame" && <FrameTabContent />}
                        {designTab === "logo" && <LogoTabContent />}
                        {designTab === "style" && <StyleTabContent />}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
