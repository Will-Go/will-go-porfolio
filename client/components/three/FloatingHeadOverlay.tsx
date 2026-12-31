"use client";

import { Suspense } from "react";
import { unstable_ViewTransition as ViewTransition } from "react";
import { Canvas, events } from "@react-three/fiber";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";
import WilsonFloatingHead from "@/components/three/WilsonFloatingHead";
import { PanelContent } from "./PanelContent";
import { getPanelHeadPlacement } from "./panelHeadPlacement";
import { usePanelAnchorPosition } from "./hook/usePanelAnchorPosition";
import { cn } from "@/utils/cn";
import { useLocomotionStore } from "@/stores/useLocomotionStore";
import type { HeadMood } from "./headMorphs";

// Avoid scale on the head wrapper — CSS transform scale on a Canvas parent
// fights ResizeObserver and makes the head appear to grow during scroll.
const viewportHeadVariants = {
  initial: { opacity: 0, x: 200, y: 200 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { type: "spring", damping: 20, stiffness: 120 },
  },
  exit: {
    opacity: 0,
    x: 200,
    y: 200,
    transition: { type: "spring", damping: 20, stiffness: 120 },
  },
};

const panelHeadVariants = {
  initial: { opacity: 0, y: -40 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", damping: 20, stiffness: 120 },
  },
  exit: {
    opacity: 0,
    y: -40,
    transition: { type: "spring", damping: 20, stiffness: 120 },
  },
};

const bubbleVariants = {
  initial: { opacity: 0, x: 100, y: 100, scale: 0.8 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: { type: "spring", damping: 15, stiffness: 120 },
  },
  exit: {
    opacity: 0,
    x: 100,
    y: 100,
    scale: 0.8,
    transition: { type: "spring", damping: 15, stiffness: 120 },
  },
};

const HEAD_SIZE = { width: 140, height: 200 } as const;
const PANEL_HEAD_GAP = 16;

interface IFloatingHeadOverlayProps {
  /** Show the in-world welcome bubble (3D explore mode, bottom-right). */
  showInWorldBubble?: boolean;
  /** Expanded panel zone — enables panel-anchored placement when configured. */
  activePanelZone?: string | null;
  locked?: boolean;
}

export interface FloatingHeadProps {
  locked?: boolean;
  mood: HeadMood;
  variants: Variants;
  className?: string;
}

function FloatingHead({
  locked,
  mood,
  variants,
  className,
}: FloatingHeadProps) {
  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      data-head-mood={mood}
      className={cn("relative z-0 shrink-0", className)}
      style={className ? undefined : HEAD_SIZE}
    >
      <Canvas
        camera={{ position: [0, -0.12, 3.15], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        events={(state) => ({ ...events(state), enabled: false })}
        style={{ background: "transparent", pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[2, 3, 4]} intensity={1} />
          <WilsonFloatingHead
            locked={locked}
            mood={mood}
            look={mood === "run" || mood === "surprised" ? "front" : "pointer"}
          />
        </Suspense>
      </Canvas>
    </motion.div>
  );
}

export default function FloatingHeadOverlay({
  showInWorldBubble = false,
  activePanelZone = null,
  locked,
}: IFloatingHeadOverlayProps) {
  const t = useTranslations();
  const placement = activePanelZone
    ? getPanelHeadPlacement(activePanelZone)
    : null;
  const isPanelAnchored = placement === "panel-top-center";
  const anchorPosition = usePanelAnchorPosition(
    isPanelAnchored ? activePanelZone : null,
  );
  const panelOpen = Boolean(activePanelZone);
  const mood = useLocomotionStore((s) => s.mood);

  const identity = (
    <div
      className={cn(
        panelOpen
          ? "sr-only"
          : "mt-1 max-w-[min(16rem,calc(100vw-1.5rem))] text-center",
      )}
    >
      <h1 className="font-display text-base leading-tight font-semibold tracking-tight text-white sm:text-lg">
        {t("navigation.brand.name")}
      </h1>
      <p className="mt-0.5 text-xs text-gray-300 sm:text-sm">
        {t("home.title")}
      </p>
    </div>
  );

  if (isPanelAnchored) {
    return (
      <>
        {identity}
        {anchorPosition && (
          <div
            className="fixed z-50 flex flex-col items-center pointer-events-none"
            style={{
              left: anchorPosition.left,
              top: anchorPosition.top,
              transform: `translate(-50%, calc(-100% - ${PANEL_HEAD_GAP}px))`,
            }}
          >
            <FloatingHead
              locked={locked}
              mood={mood}
              variants={panelHeadVariants}
            />
          </div>
        )}
      </>
    );
  }

  return (
    <div className="pointer-events-none fixed right-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex flex-col items-end md:right-8">
      <AnimatePresence>
        {showInWorldBubble && (
          <motion.div
            key="welcome-bubble"
            variants={bubbleVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="pointer-events-auto fixed inset-x-4 top-40 z-50 md:relative md:inset-auto md:right-16 md:bottom-2 md:w-[min(22rem,calc(100vw-5.5rem))] md:overscroll-contain"
          >
            <div className="relative max-h-[22vh] overflow-y-auto rounded-xl border border-white/15 bg-black/70 p-3 text-white backdrop-blur-md max-md:[&_.welcome-detail]:hidden md:max-h-none md:rounded-2xl md:border-accent-500/20 md:bg-black/50 md:p-4 md:shadow-[0_0_40px_rgba(1,65,255,0.08)] md:backdrop-blur-xl">
              <PanelContent zone="welcome" />
            </div>
            <div className="absolute -bottom-2 right-8 hidden h-3 w-3 rotate-45 border-r border-b border-accent-500/20 bg-black/50 backdrop-blur-xl md:block" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col items-center">
        <ViewTransition name="Wilson-avatar">
          <FloatingHead
            locked={locked}
            mood={mood}
            variants={viewportHeadVariants}
            className="h-[112px] w-[80px] md:h-[200px] md:w-[140px]"
          />
        </ViewTransition>
        {identity}
      </div>
    </div>
  );
}
