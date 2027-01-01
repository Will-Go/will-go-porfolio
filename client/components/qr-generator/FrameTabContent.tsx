"use client";

import { useTranslations } from "next-intl";
import FrameThumb from "@/components/qr-generator/FrameThumb";
import { Button } from "@/components/ui/button";
import { QR_FRAMES } from "@/lib/qr/frames";
import { useQrGeneratorStore } from "@/stores/useQrGeneratorStore";

export default function FrameTabContent() {
  const t = useTranslations("qrTool");
  const frame = useQrGeneratorStore((state) => state.frame);
  const setFrame = useQrGeneratorStore((state) => state.setFrame);

  return (
    <div className="grid grid-cols-4 gap-3 pb-2 sm:grid-cols-6">
      {QR_FRAMES.map((item) => (
        <Button
          key={item.id}
          type="button"
          variant={frame === item.id ? "accent" : "outline"}
          rounded="xl"
          data-testid={`qr-frame-${item.id}`}
          aria-label={t(`frames.${item.id}`)}
          aria-pressed={frame === item.id}
          onClick={() => setFrame(item.id)}
          className="aspect-square h-auto w-full p-1.5"
        >
          <FrameThumb id={item.id} caption={t("scanMe")} />
        </Button>
      ))}
    </div>
  );
}
