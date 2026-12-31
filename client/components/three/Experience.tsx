"use client";

import {
  useState,
  useCallback,
  Suspense,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { FaTimes } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { EYE, STATIONS, THEMED_PANELS } from "./constants";
import { Room } from "./Room";
import { Station } from "./Station";
import { PathTrail } from "./PathTrail";
import Player from "./Player";
import { PanelContent } from "./PanelContent";
import FloatingHeadOverlay from "./FloatingHeadOverlay";
import LocomotionHud from "./LocomotionHud";
import TouchLocomotionControls from "./TouchLocomotionControls";
import StartIntroOverlay from "./StartIntroOverlay";
import { ScrollDownHintIcon } from "./ScrollDownHintIcon";
import { usePanelStore } from "@/stores/usePanelStore";
import { useIntroStore } from "@/stores/useIntroStore";
import { useStationStore } from "@/stores/useStationStore";

const CAMERA_SETTINGS = {
  position: [0, EYE, 0] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
  fov: 75,
  near: 0.1,
  far: 100,
};

const CANVAS_DPR: [number, number] = [1, 1.5];

const TV_PANEL_CLOSED = "inset(50% 0% 50% 0%)";
const TV_PANEL_OPEN = "inset(0% 0% 0% 0%)";

const TV_PANEL_TRANSITION = {
  duration: 0.55,
  ease: [0.76, 0, 0.24, 1] as [number, number, number, number],
};

const TV_PANEL_EXIT_TRANSITION = {
  duration: 0.45,
  ease: [0.76, 0, 0.24, 1] as [number, number, number, number],
};

export interface ThreeExperienceProps {
  onContextLost?: () => void;
}

export default function ThreeExperience({
  onContextLost,
}: ThreeExperienceProps) {
  const t = useTranslations("threeExperience");
  const tRoot = useTranslations();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [showWelcome, setShowWelcome] = useState(false);
  const [locked, setLocked] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const introComplete = useIntroStore((s) => s.introComplete);
  const setIntroComplete = useIntroStore((s) => s.setIntroComplete);
  const expandedPanel = usePanelStore((s) => s.expandedPanel);
  const openPanel = usePanelStore((s) => s.openPanel);
  const closePanel = usePanelStore((s) => s.closePanel);
  const visited = useStationStore((s) => s.visited);
  const nextStationId = useStationStore((s) => s.nextStationId);
  const markVisited = useStationStore((s) => s.markVisited);
  const visitedStationIds = useMemo(() => new Set(visited), [visited]);
  const panelScrollRef = useRef<HTMLDivElement>(null);
  const [panelScrollEl, setPanelScrollEl] = useState<HTMLDivElement | null>(
    null,
  );

  const setPanelScrollNode = useCallback((node: HTMLDivElement | null) => {
    panelScrollRef.current = node;
    setPanelScrollEl(node);
  }, []);

  const onWelcomeZoneChange = useCallback(
    (inside: boolean) => setShowWelcome(inside),
    [],
  );
  const onLockChange = useCallback((l: boolean) => setLocked(l), []);
  const onSectionClick = useCallback(
    (id: string) => {
      document.exitPointerLock();
      markVisited(id);
      openPanel(id);
    },
    [markVisited, openPanel],
  );
  const onWelcomeSignClick = useCallback(() => {
    document.exitPointerLock();
    markVisited("welcome");
    openPanel("welcome");
  }, [markVisited, openPanel]);
  const onHoverChange = useCallback(
    (id: string | null) => setHoveredSection(id),
    [],
  );

  const panelOpen = expandedPanel !== null;
  const lastPanelRef = useRef<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (expandedPanel) {
      lastPanelRef.current = expandedPanel;
      closeButtonRef.current?.focus({ preventScroll: true });
    } else if (lastPanelRef.current) {
      const stationControls = [
        ...document.querySelectorAll<HTMLElement>(
          `[data-station="${lastPanelRef.current}"]`,
        ),
      ];
      const visibleControl = stationControls.find(
        (control) => control.getClientRects().length > 0,
      );
      (visibleControl ?? stationControls[0])?.focus({ preventScroll: true });
      lastPanelRef.current = null;
    }
  }, [expandedPanel]);

  useEffect(() => {
    setIntroComplete(false);
  }, [setIntroComplete]);

  useEffect(() => {
    if (!panelOpen) return;
    document.exitPointerLock();
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // A nested dialog or select handles Escape first and prevents default.
      if (event.key === "Escape" && !event.defaultPrevented) closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panelOpen, closePanel]);

  return (
    <>
      {!introComplete && <StartIntroOverlay />}

      <div style={{ position: "fixed", inset: 0, zIndex: 30 }}>
        <Canvas
          camera={CAMERA_SETTINGS}
          style={{ width: "100%", height: "100%" }}
          dpr={CANVAS_DPR}
          performance={{ min: 0.5 }}
          gl={{
            antialias: false,
            powerPreference: "high-performance",
            toneMapping: ACESFilmicToneMapping,
            toneMappingExposure: 1.5,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleContextLost = (event: Event) => {
              event.preventDefault();
              // Unmounting the canvas also loses the context. That is not a failure.
              if (!canvas.isConnected) return;
              onContextLost?.();
            };
            canvas.addEventListener("webglcontextlost", handleContextLost);
          }}
        >
          <Suspense fallback={null}>
            <color attach="background" args={["#000"]} />
            <fog attach="fog" args={["#0a0a18", 20, 52]} />
            <ambientLight intensity={0.7} color="#ffffff" />
            <hemisphereLight
              color="#3a3a6a"
              groundColor="#0a0a1a"
              intensity={0.6}
            />
            <directionalLight
              position={[10, 18, 8]}
              intensity={1.1}
              color="#ffffff"
            />
            <pointLight
              position={[0, 6, 8]}
              intensity={1.2}
              color="#0141ff"
              distance={28}
            />
            <pointLight
              position={[0, 6, -10]}
              intensity={1.2}
              color="#8b5cf6"
              distance={28}
            />
            <Room />
            <PathTrail />

            {STATIONS.map((station) => (
              <Station
                key={station.id}
                station={station}
                title={tRoot(station.titleKey)}
                hovered={hoveredSection === station.id}
                visited={visitedStationIds.has(station.id)}
                isNext={nextStationId === station.id}
                panelOpen={expandedPanel !== null}
                onClick={() => onSectionClick(station.id)}
              />
            ))}
            <Player
              onWelcomeZoneChange={onWelcomeZoneChange}
              onLockChange={onLockChange}
              onSectionClick={onSectionClick}
              onHoverChange={onHoverChange}
              expandedPanel={expandedPanel}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Crosshair (visible when pointer is locked) */}
      {locked && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none">
          <div
            className={cn(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200",
              hoveredSection
                ? "border-accent-400 bg-accent-500/15 scale-125"
                : "border-white/40",
            )}
          >
            <div
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-colors duration-200",
                hoveredSection ? "bg-accent-400" : "bg-white/60",
              )}
            />
          </div>
        </div>
      )}

      {/* Panels — fullscreen TV wipe: center → edges on open, edges → center on close */}
      <AnimatePresence mode="wait">
        {panelOpen && expandedPanel && (
          <motion.div
            key={expandedPanel}
            role="dialog"
            aria-label={tRoot(
              STATIONS.find((s) => s.id === expandedPanel)?.titleKey ??
                "threeExperience.stations.label",
            )}
            initial={{ clipPath: TV_PANEL_CLOSED }}
            animate={{
              clipPath: TV_PANEL_OPEN,
              transition: TV_PANEL_TRANSITION,
            }}
            exit={{
              clipPath: TV_PANEL_CLOSED,
              transition: TV_PANEL_EXIT_TRANSITION,
            }}
            className={cn(
              "fixed inset-0 z-40",
              THEMED_PANELS.has(expandedPanel)
                ? "bg-gray-100 text-gray-900 dark:bg-black dark:text-white"
                : "dark bg-black text-white",
              "will-change-[clip-path]",
            )}
          >
            <div
              ref={setPanelScrollNode}
              data-lenis-prevent
              className="absolute inset-0 h-dvh overflow-y-auto overscroll-contain"
            >
              <div
                className={cn(
                  "relative flex w-full flex-col px-6 py-16 sm:px-12 md:px-16 lg:px-24",
                  expandedPanel !== "experience" && "min-h-dvh",
                )}
              >
                <Button
                  ref={closeButtonRef}
                  type="button"
                  variant="outline"
                  size="iconLg"
                  rounded="full"
                  onClick={closePanel}
                  className="fixed top-6 right-6 z-50 sm:top-8 sm:right-8"
                  aria-label={tRoot("common.close")}
                >
                  <FaTimes className="text-sm" />
                </Button>
                <div
                  className={cn(
                    "mx-auto flex w-full flex-1 flex-col",
                    expandedPanel === "projects"
                      ? "max-w-7xl justify-center"
                      : expandedPanel === "experience"
                        ? "max-w-5xl justify-start pb-24"
                        : "max-w-3xl justify-center",
                  )}
                >
                  <PanelContent
                    zone={expandedPanel}
                    scrollContainer={panelScrollEl}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Below xl the hint stays left of the name under the head. On a phone it sits above the head. */}
      {introComplete && !locked && !expandedPanel && !prefersReducedMotion && (
        <div className="pointer-events-none fixed bottom-[11.5rem] left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2 md:bottom-8 md:left-4 md:right-[16.5rem] md:w-auto md:max-w-none md:translate-x-0 xl:left-1/2 xl:right-auto xl:w-max xl:max-w-[calc(100vw-2rem)] xl:-translate-x-1/2">
          <div className="flex items-center gap-2.5 text-sm text-white/90">
            <ScrollDownHintIcon />
            <span>{t("scrollDownToAdvance")}</span>
          </div>

          <div className="hidden max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-lg border border-white/15 bg-black/70 px-5 py-2.5 text-xs text-gray-300 backdrop-blur-md lg:flex">
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-accent-500/10 border border-accent-500/20 text-accent-200 text-xs">
                {t("clickKey")}
              </kbd>
              {t("clickToLook")}
            </span>
            <span className="w-px h-3 bg-accent-500/20" />
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-accent-500/10 border border-accent-500/20 text-accent-200 text-xs">
                WASD
              </kbd>
              {t("wasdToMove")}
            </span>
            <span className="w-px h-3 bg-accent-500/20" />
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-accent-500/10 border border-accent-500/20 text-accent-200 text-xs">
                Shift
              </kbd>
              {t("shiftToRun")}
            </span>
            <span className="w-px h-3 bg-accent-500/20" />
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-accent-500/10 border border-accent-500/20 text-accent-200 text-xs">
                Space
              </kbd>
              {t("spaceToJump")}
            </span>
            <span className="w-px h-3 bg-accent-500/20" />
            <span className="text-gray-300">{t("clickPanelsToExplore")}</span>
          </div>
        </div>
      )}

      {/* ESC hint when locked. Same clearance as the controls hint, so it stays off the name. */}
      {locked && (
        <div className="pointer-events-none fixed bottom-[11.5rem] left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 md:bottom-8 md:left-4 md:right-[16.5rem] md:flex md:w-auto md:max-w-none md:translate-x-0 md:justify-center xl:left-1/2 xl:right-auto xl:max-w-[calc(100vw-2rem)] xl:-translate-x-1/2">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-accent-500/10 bg-black/70 px-3 py-1.5 text-center text-xs text-gray-300 backdrop-blur-sm">
            {t("press")}{" "}
            <kbd className="px-1 py-0.5 rounded bg-accent-500/10 border border-accent-500/20 text-accent-200">
              ESC
            </kbd>{" "}
            {t("releaseCursor")}
          </div>
        </div>
      )}

      {introComplete && <LocomotionHud />}
      {introComplete && !expandedPanel && <TouchLocomotionControls />}

      <FloatingHeadOverlay
        showInWorldBubble={showWelcome && !expandedPanel}
        activePanelZone={expandedPanel}
        locked={locked}
      />
    </>
  );
}
