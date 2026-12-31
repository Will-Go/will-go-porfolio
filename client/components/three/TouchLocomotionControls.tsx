"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

function setVirtualKey(code: string, down: boolean) {
  window.dispatchEvent(
    new KeyboardEvent(down ? "keydown" : "keyup", {
      code,
      bubbles: true,
    }),
  );
}

export interface HoldButtonProps {
  code: string;
  label: string;
  className?: string;
}

function HoldButton({ code, label, className }: HoldButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      rounded="lg"
      className={className}
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setVirtualKey(code, true);
      }}
      onPointerUp={() => setVirtualKey(code, false)}
      onPointerCancel={() => setVirtualKey(code, false)}
    >
      {label}
    </Button>
  );
}

export default function TouchLocomotionControls() {
  const t = useTranslations("threeExperience");
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarse(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  if (!coarse) return null;

  return (
    <div className="fixed bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] left-3 z-50 flex items-end gap-3 md:left-8">
      <div className="grid grid-cols-3 gap-1.5">
        <span />
        <HoldButton code="KeyW" label={t("moveForward")} />
        <span />
        <HoldButton code="KeyA" label={t("moveLeft")} />
        <HoldButton code="KeyS" label={t("moveBack")} />
        <HoldButton code="KeyD" label={t("moveRight")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <HoldButton code="ShiftLeft" label={t("run")} />
        <HoldButton code="Space" label={t("jump")} />
      </div>
    </div>
  );
}
