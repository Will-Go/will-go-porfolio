"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import ProjectCard from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import type Project from "@/interfaces/IProject";
import { cn } from "@/utils/cn";

const VISIBLE_RANGE = 2;
const CONTROL_SIZE = 44;
const CONTROLS_CHROME = CONTROL_SIZE * 2 + 16;

export interface ProjectsCarouselProps {
  projects: Project[];
}

function getWrappedOffset(
  index: number,
  activeIndex: number,
  total: number,
): number {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

function getMetrics(width: number) {
  const isPhone = width < 640;
  return {
    cardWidth: isPhone
      ? Math.min(width - 40, 340)
      : Math.min(Math.max(width * 0.3, 340), 400),
    spacing: isPhone
      ? Math.min(Math.max(width * 0.12, 36), 56)
      : Math.min(Math.max(width * 0.2, 90), 260),
    maxDots: Math.max(1, Math.floor((width - CONTROLS_CHROME) / CONTROL_SIZE)),
  };
}

// When an expanded card collapses, the content below jumps up. Keep the
// controls where they were, without scrolling past the top of the section.
function useKeepInViewOnShrink(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const container = root.closest<HTMLElement>("[data-lenis-prevent]");
    const section = root.closest<HTMLElement>("[data-snap-section]");
    const getScroll = () => (container ? container.scrollTop : window.scrollY);
    const getBottom = () => root.getBoundingClientRect().bottom + getScroll();

    let height = root.offsetHeight;
    let bottom = getBottom();
    let scroll = getScroll();
    const trackScroll = () => {
      // Ignore the clamp the browser applies when the page gets shorter.
      if (root.offsetHeight !== height) return;
      scroll = getScroll();
      bottom = getBottom();
    };

    const observer = new ResizeObserver(() => {
      const nextHeight = root.offsetHeight;
      const nextBottom = getBottom();
      const shift = bottom - nextBottom;
      const hasShrunk = nextHeight < height - 1 && shift > 1;
      height = nextHeight;
      bottom = nextBottom;

      const viewport = container?.clientHeight ?? window.innerHeight;
      const wasVisible =
        scroll < nextBottom + shift &&
        scroll + viewport > nextBottom - nextHeight;
      if (hasShrunk && wasVisible) {
        const floor = section
          ? Math.min(scroll, section.getBoundingClientRect().top + getScroll())
          : 0;
        const top = Math.max(floor, scroll - shift);
        (container ?? window).scrollTo({ top, behavior: "instant" });
      }
      scroll = getScroll();
    });

    const scroller = container ?? window;
    scroller.addEventListener("scroll", trackScroll, { passive: true });
    observer.observe(root);
    return () => {
      scroller.removeEventListener("scroll", trackScroll);
      observer.disconnect();
    };
  }, [rootRef]);
}

export default function ProjectsCarousel({ projects }: ProjectsCarouselProps) {
  const t = useTranslations("projects.carousel");
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [metrics, setMetrics] = useState(() =>
    getMetrics(typeof window === "undefined" ? 1024 : window.innerWidth - 64),
  );
  const { spacing, cardWidth, maxDots } = metrics;
  const total = projects.length;
  useKeepInViewOnShrink(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => {
      if (root.clientWidth > 0) setMetrics(getMetrics(root.clientWidth));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((current) => (current + direction + total) % total);
    },
    [total],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target?.closest?.(
          "input, textarea, select, [contenteditable='true'], [role='dialog']",
        )
      ) {
        return;
      }

      const root = rootRef.current;
      const scope = root?.closest("#projects") ?? root;
      const active = document.activeElement;
      if (!root || !active || !scope?.contains(active)) return;

      // The focused control is about to leave the active slide.
      if (active.closest("[data-carousel-slide]")) {
        root.focus({ preventScroll: true });
      }

      event.preventDefault();
      goTo(event.key === "ArrowLeft" ? -1 : 1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goTo]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x < -threshold) goTo(1);
    else if (info.offset.x > threshold) goTo(-1);
  };

  const hasControls = total > 1;
  const showDots = total <= maxDots;

  return (
    <section
      ref={rootRef}
      className="relative isolate flex w-full flex-col rounded-lg select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      aria-roledescription="carousel"
      aria-label={t("label")}
      tabIndex={0}
    >
      <div
        className="relative mx-auto w-full overflow-x-clip"
        style={{ perspective: "1200px" }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-[10%] top-1/2 h-[55%] -translate-y-1/2 rounded-full bg-accent-500/8 blur-[80px]" />
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-linear-to-r from-transparent via-accent-500/25 to-transparent" />
        </div>

        {/* Every slide shares one grid cell, so the stage is as tall as the
            tallest card and nothing inside a card is clipped. */}
        <motion.div
          className="relative grid w-full grid-cols-1 justify-items-center overflow-x-clip transform-3d"
          drag={hasControls ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={handleDragEnd}
        >
          {projects.map((project, index) => {
            const offset = getWrappedOffset(index, activeIndex, total);
            const isCenter = offset === 0;
            const distance = Math.abs(offset);
            const isHidden = distance > VISIBLE_RANGE;
            const depth = Math.min(distance, VISIBLE_RANGE + 1);

            return (
              <motion.div
                key={`${project.name}-${index}`}
                data-carousel-slide
                data-active={isCenter}
                className={cn(
                  "col-start-1 row-start-1 max-w-full pb-1",
                  !isCenter && "cursor-pointer",
                  isHidden && "pointer-events-none",
                )}
                style={{
                  width: cardWidth,
                  zIndex: VISIBLE_RANGE + 2 - depth,
                  visibility: isHidden ? "hidden" : "visible",
                }}
                initial={false}
                animate={{
                  x: Math.sign(offset) * depth * spacing,
                  rotateY: Math.sign(offset) * depth * -32,
                  z: -depth * 70,
                  scale: 1 - depth * 0.1,
                  opacity: isHidden ? 0 : 1 - depth * 0.22,
                  filter: `blur(${depth * 0.6}px)`,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 280,
                        damping: 28,
                        mass: 0.85,
                      }
                }
                onClick={() => {
                  if (!isCenter) setActiveIndex(index);
                }}
                aria-hidden={!isCenter}
              >
                <ProjectCard index={index} isActive={isCenter} {...project} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {hasControls && (
        <>
          <p className="sr-only" aria-live="polite">
            {t("position", { current: activeIndex + 1, total })}
          </p>
          <div className="relative z-20 mt-3 flex shrink-0 items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="iconLg"
              rounded="full"
              onClick={() => goTo(-1)}
              className="group shrink-0"
              aria-label={t("previous")}
            >
              <ChevronLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            </Button>

            {showDots ? (
              <div className="flex items-center justify-center">
                {projects.map((project, index) => (
                  <Button
                    key={`dot-${project.name}-${index}`}
                    type="button"
                    variant="ghost"
                    size="iconLg"
                    rounded="full"
                    onClick={() => setActiveIndex(index)}
                    className="shrink-0"
                    aria-label={t("goToProject", { name: project.name })}
                    aria-current={index === activeIndex}
                  >
                    <span
                      className={cn(
                        "h-2 rounded-full transition-all duration-300",
                        index === activeIndex
                          ? "w-6 bg-accent-500 dark:bg-accent-300"
                          : "w-2 bg-gray-600 hover:bg-accent-500/50 dark:bg-primary-400 dark:hover:bg-accent-300",
                      )}
                    />
                  </Button>
                ))}
              </div>
            ) : (
              <span
                aria-hidden
                data-carousel-position
                className="min-w-24 text-center text-sm font-medium text-gray-800 tabular-nums dark:text-primary-100"
              >
                {t("position", { current: activeIndex + 1, total })}
              </span>
            )}

            <Button
              type="button"
              variant="outline"
              size="iconLg"
              rounded="full"
              onClick={() => goTo(1)}
              className="group shrink-0"
              aria-label={t("next")}
            >
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
          </div>

          <p className="mx-auto mt-1 text-center text-xs tracking-[0.08em] text-gray-800 uppercase dark:text-primary-200">
            {t("hint")}
          </p>
        </>
      )}
    </section>
  );
}
