"use client";

import { useTranslations } from "next-intl";
import { STATIONS } from "@/components/three/constants";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/button";
import { FaCheck } from "react-icons/fa";

export interface StationNavProps {
  visited: Set<string>;
  nextStationId: string | null;
  hidden: boolean;
  disabled: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

/**
 * First-person HUD. The room stays clear: identity sits in a corner, and the
 * stations sit in a bottom bar, the way exploration games keep waypoints off
 * the center of the view. Labels inside the scene shrink with distance, so
 * these buttons give every station a full-size target.
 */
export default function StationNav({
  visited,
  nextStationId,
  hidden,
  disabled,
  onSelect,
  onHover,
}: StationNavProps) {
  const t = useTranslations();
  const nextLabel = nextStationId
    ? t(`threeExperience.stations.${nextStationId}`)
    : t("threeExperience.stations.complete");

  return (
    <div
      className={cn(
        "dark pointer-events-none fixed inset-0 z-[35] text-white",
        hidden && "opacity-0",
      )}
    >
      <div className="absolute top-24 left-4 max-w-[min(100%-7rem,20rem)]">
        <h1 className="font-display text-lg leading-tight font-semibold tracking-tight sm:text-xl">
          {t("navigation.brand.name")}
        </h1>
        <p className="mt-0.5 text-sm text-gray-300">{t("home.title")}</p>
      </div>

      <nav
        inert={hidden}
        aria-label={t("threeExperience.stations.label")}
        className={cn(
          "absolute inset-x-0 bottom-0 border-t border-white/15 bg-black/75 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md",
          !disabled && "pointer-events-auto",
        )}
      >
        <p className="mb-1.5 text-center text-xs text-gray-300">
          <span className="text-gray-400">
            {t("threeExperience.stations.next")}
          </span>{" "}
          <span className="font-medium text-white">{nextLabel}</span>
          <span aria-hidden className="mx-2 text-white/30">
            ·
          </span>
          <span>
            {t("threeExperience.stations.progress", {
              done: visited.size,
              total: STATIONS.length,
            })}
          </span>
        </p>
        <ol className="mx-auto grid max-w-5xl grid-cols-3 gap-2 sm:grid-cols-6">
          {STATIONS.map((station) => {
            const isVisited = visited.has(station.id);
            const isNext = nextStationId === station.id;
            const label = t(`threeExperience.stations.${station.id}`);
            return (
              <li key={station.id}>
                <Button
                  type="button"
                  variant={isNext ? "secondary" : "outline"}
                  size="xl"
                  rounded="lg"
                  data-station={station.id}
                  aria-haspopup="dialog"
                  aria-current={isNext ? "step" : undefined}
                  aria-label={
                    isVisited
                      ? t("threeExperience.stations.visited", { name: label })
                      : label
                  }
                  onClick={() => {
                    onHover(null);
                    onSelect(station.id);
                  }}
                  onMouseEnter={() => onHover(station.id)}
                  onMouseLeave={() => onHover(null)}
                  className="h-auto min-h-11 w-full gap-1.5 px-1.5 text-xs sm:text-sm"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                      isVisited
                        ? "border-green-400/70 text-green-300"
                        : "border-white/40 text-gray-200",
                    )}
                  >
                    {isVisited ? (
                      <FaCheck className="text-[9px]" />
                    ) : (
                      station.step
                    )}
                  </span>
                  <span className="truncate">{label}</span>
                </Button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
