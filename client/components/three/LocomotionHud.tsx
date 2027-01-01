"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLocomotionStore } from "@/stores/useLocomotionStore";
import { cn } from "@/utils/cn";

const HIDE_DELAY_MS = 1000;

export default function LocomotionHud() {
  const t = useTranslations("threeExperience");
  const stamina = useLocomotionStore((s) => s.stamina);
  const recovering = useLocomotionStore((s) => s.recovering);
  const exhausted = useLocomotionStore((s) => s.exhausted);
  const gait = useLocomotionStore((s) => s.gait);
  const mood = useLocomotionStore((s) => s.mood);
  const pct = Math.round(stamina * 100);
  const low = stamina < 0.28 || exhausted;
  const full = pct === 100 && !exhausted;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!full) {
      setVisible(true);
      return;
    }
    if (!visible) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, HIDE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [full, visible]);

  return (
    <div
      data-locomotion={gait}
      data-stamina={stamina.toFixed(3)}
      data-head-mood={mood}
      data-recovering={recovering ? "true" : "false"}
      data-exhausted={exhausted ? "true" : "false"}
      data-stamina-visible={visible ? "true" : "false"}
      aria-hidden={!visible}
      className={cn(
        "pointer-events-none fixed top-24 left-3 z-50 w-[min(12.5rem,calc(100vw-8.5rem))] transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:left-8",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="dark surface-3d rounded-lg bg-black/80 px-3 py-2 text-white backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] tracking-wide text-gray-300 uppercase">
          <span>{t("stamina")}</span>
          <span className={cn(low ? "text-amber-200" : "text-white/80")}>
            {recovering || exhausted ? t("staminaRecovering") : `${pct}%`}
          </span>
        </div>
        <div
          role="meter"
          aria-label={t("stamina")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className={cn(
              "h-full origin-left rounded-full",
              low ? "bg-amber-300" : "bg-accent-400",
            )}
            style={{ transform: `scaleX(${stamina})` }}
          />
        </div>
      </div>
    </div>
  );
}
