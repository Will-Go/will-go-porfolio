"use client";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import { scrollToSection } from "@/utils/sectionSnap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import Typed from "typed.js";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { STATIONS, THEMED_PANELS } from "@/components/three/constants";
import { usePanelStore } from "@/stores/usePanelStore";
import { useStationStore } from "@/stores/useStationStore";
import { useIntroStore } from "@/stores/useIntroStore";
import { useViewModeStore } from "@/stores/useViewModeStore";
import { useMobileMenuStore } from "@/stores/useMobileMenuStore";
import { cn } from "@/utils/cn";
import {
  FaBars,
  FaCode,
  FaHome,
  FaUser,
  FaBriefcase,
  FaProjectDiagram,
  FaRocket,
} from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";

const navLinkClass =
  "relative min-h-11 px-2.5 py-2 text-[13px] font-medium tracking-wide transition-colors duration-200 rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 lg:px-3 focus-visible:outline-focus";

const NAV_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 36,
  mass: 0.85,
};

const NAV_CONTENT_SPRING = {
  type: "spring" as const,
  stiffness: 480,
  damping: 38,
  mass: 0.75,
};

interface INavbarProps {
  isMobileOrTablet?: boolean;
}

export default function Navbar({ isMobileOrTablet = false }: INavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeSection, setActiveSection] = useState("home");
  const titulo = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();
  const navRef = useRef<HTMLElement>(null);
  const t = useTranslations("navigation");
  const pathname = usePathname();
  const setIs3D = useViewModeStore((state) => state.setIs3D);
  const is3D = useViewModeStore((state) => state.is3D);
  const expandedPanel = usePanelStore((state) => state.expandedPanel);
  const openPanel = usePanelStore((state) => state.openPanel);
  const markVisited = useStationStore((state) => state.markVisited);
  const introComplete = useIntroStore((state) => state.introComplete);
  const in3DHome = is3D && !isMobileOrTablet && pathname === "/";
  const setMenuOpen = useMobileMenuStore((state) => state.setIsOpen);
  const panelOpen = isMobileOrTablet
    ? false
    : pathname === "/" && (expandedPanel !== null || (is3D && !introComplete));

  const isActive = useCallback(
    (href: string) => {
      if (href === "/" || href.startsWith("/#")) {
        const section = href.includes("#") ? href.split("#")[1] : "home";
        return pathname === "/" && activeSection === section;
      }
      return pathname === href;
    },
    [pathname, activeSection],
  );

  useEffect(() => {
    const updateScrolled = () => {
      const scrollY = lenis?.scroll ?? window.scrollY;
      setScrolled(scrollY > 20);
    };

    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    lenis?.on("scroll", updateScrolled);

    return () => {
      window.removeEventListener("scroll", updateScrolled);
      lenis?.off("scroll", updateScrolled);
    };
  }, [lenis]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const updateNarrow = () => {
      setIsNarrow(media.matches);
      if (!media.matches) setIsOpen(false);
    };
    updateNarrow();
    media.addEventListener("change", updateNarrow);
    return () => {
      media.removeEventListener("change", updateNarrow);
    };
  }, []);

  useEffect(() => {
    const sectionIds = ["home", "about", "projects", "experience"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const id = visible[0].target.id;
          if (id && sectionIds.includes(id)) {
            setActiveSection(id);
          }
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
    // The 2D sections mount after the navbar when leaving the 3D view.
  }, [is3D]);

  const links = [
    { text: t("home"), href: "/", icon: <FaHome /> },
    { text: t("about"), href: "/#about", icon: <FaUser /> },
    { text: t("projects"), href: "/#projects", icon: <FaProjectDiagram /> },
    { text: t("experience"), href: "/#experience", icon: <FaBriefcase /> },
    { text: t("apps"), href: "/apps", icon: <FaRocket /> },
  ];

  const desktopLinks = links.slice(1);

  const typedTitles = useMemo(
    () => [
      t("titles.0"),
      t("titles.1"),
      t("titles.2"),
      t("titles.3"),
      t("titles.4"),
    ],
    [t],
  );

  const typedTitleWidthCh = useMemo(
    () => Math.max(...typedTitles.map((title) => title.length)),
    [typedTitles],
  );

  const openStation = (stationId: string) => {
    document.exitPointerLock();
    markVisited(stationId);
    openPanel(stationId);
    setIsOpen(false);
  };

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const sectionId = href === "/" ? "home" : href.split("#")[1];
    if (!sectionId) return;

    if (
      in3DHome &&
      (sectionId === "home" ||
        STATIONS.some((station) => station.id === sectionId))
    ) {
      e.preventDefault();
      openStation(sectionId === "home" ? "welcome" : sectionId);
      return;
    }

    if (sectionId === "home") return;

    setIs3D(false);
    setActiveSection(sectionId);
    setIsOpen(false);

    if (pathname === "/") {
      e.preventDefault();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (lenis) {
            scrollToSection(lenis, sectionId);
            return;
          }

          document.getElementById(sectionId)?.scrollIntoView({
            behavior: prefersReducedMotion ? "instant" : "smooth",
          });
        });
      });
    }
  };

  useEffect(() => {
    const brandNode = titulo.current;
    if (!brandNode) return;

    if (prefersReducedMotion) {
      brandNode.textContent = t("brand.name");
      return;
    }

    const typed = new Typed(brandNode, {
      strings: typedTitles,
      typeSpeed: 50,
      backSpeed: 50,
      backDelay: 1000,
      loop: true,
    });

    return () => {
      typed.destroy();
      brandNode.textContent = t("brand.name");
    };
  }, [typedTitles, prefersReducedMotion, t]);

  useEffect(() => {
    setMenuOpen(isOpen);
    if (isOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
        setMenuOpen(false);
      };
    }
  }, [isOpen, setMenuOpen]);

  // The 3D room is always dark, so the bar over it keeps its dark styling.
  const overThemedPanel =
    expandedPanel !== null && THEMED_PANELS.has(expandedPanel);
  const overDarkScene =
    is3D && !isMobileOrTablet && pathname === "/" && !overThemedPanel;
  const isCompactNav = scrolled || isOpen;
  const isMobileScrolledCompact = isNarrow && scrolled && !isOpen && !panelOpen;

  return (
    <>
      <motion.nav
        ref={navRef}
        initial={{ opacity: 0, y: -12 }}
        animate={{
          opacity: 1,
          y: 0,
          width: panelOpen
            ? 56
            : isMobileScrolledCompact
              ? "auto"
              : "min(calc(100vw - 1.5rem), 64rem)",
        }}
        transition={{
          opacity: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          width: NAV_SPRING,
        }}
        className={cn(
          "fixed left-1/2 z-50 -translate-x-1/2 rounded-full",
          overDarkScene && "dark",
          isMobileScrolledCompact
            ? "top-2 py-0"
            : cn("py-2", isCompactNav || panelOpen ? "top-3" : "top-5"),
          panelOpen ? "overflow-hidden" : "overflow-visible",
          panelOpen
            ? cn(
                "border-0 shadow-none ring-0 backdrop-blur-none dark:bg-black",
                overThemedPanel ? "bg-transparent" : "bg-black",
              )
            : isMobileScrolledCompact
              ? "border-0 bg-transparent shadow-none ring-0 backdrop-blur-none"
              : cn(
                  "bg-white/20 shadow-lg shadow-black/5 backdrop-blur-2xl backdrop-saturate-150 dark:bg-white/5 dark:shadow-black/40",
                  !isOpen &&
                    "border border-white/30 ring-1 ring-inset ring-white/40 dark:border-white/10 dark:ring-white/10",
                  isOpen && "border border-transparent ring-0 dark:bg-black/60",
                  scrolled && !isOpen && "bg-white/30 dark:bg-white/8",
                ),
        )}
      >
        <div
          className={cn(
            "flex w-full min-w-0 items-center",
            panelOpen ? "overflow-hidden" : "overflow-visible",
            panelOpen
              ? "justify-center px-2 py-2"
              : isMobileScrolledCompact
                ? "h-11 justify-between gap-2 px-2 py-0"
                : "h-11 justify-between px-4 py-2.5",
          )}
        >
          <Link
            className="group flex shrink-0 items-center overflow-hidden rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            aria-label={t("brandHome", { name: t("brand.name") })}
            onClick={(event) => {
              setIsOpen(false);
              if (!in3DHome) return;
              event.preventDefault();
              openStation("welcome");
            }}
            href="/"
            data-station={in3DHome ? "welcome" : undefined}
          >
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                isMobileScrolledCompact ? "h-11 w-11" : "h-11 w-11",
                panelOpen
                  ? cn(
                      "dark:border-white/20 dark:bg-white/10 dark:group-hover:border-white/40 dark:group-hover:bg-white/20",
                      overThemedPanel
                        ? "border-gray-300 bg-white group-hover:bg-gray-200"
                        : "border-white/20 bg-white/10 group-hover:border-white/40 group-hover:bg-white/20",
                    )
                  : isMobileScrolledCompact
                    ? "border-white/25 bg-white/15 group-hover:border-accent-400/50 group-hover:bg-accent-500/80 dark:border-white/15 dark:bg-white/10 dark:group-hover:bg-accent-400/80"
                    : "border-white/30 bg-white/25 group-hover:border-accent-400/50 group-hover:bg-accent-500/80 dark:border-white/15 dark:bg-white/10 dark:group-hover:bg-accent-400/80",
              )}
            >
              <FaCode
                aria-hidden
                className={cn(
                  "text-xs transition-colors duration-200",
                  panelOpen
                    ? overThemedPanel
                      ? "text-gray-900 dark:text-white"
                      : "text-white group-hover:text-white"
                    : "text-primary-900 group-hover:text-white dark:text-primary-50 dark:group-hover:text-primary-950",
                )}
              />
            </div>
            <motion.div
              layout="size"
              initial={false}
              animate={{
                width:
                  panelOpen || isMobileScrolledCompact
                    ? 0
                    : `${typedTitleWidthCh}ch`,
                opacity: panelOpen || isMobileScrolledCompact ? 0 : 1,
                marginLeft: panelOpen || isMobileScrolledCompact ? 0 : 10,
              }}
              transition={NAV_CONTENT_SPRING}
              aria-hidden
              className="hidden overflow-hidden sm:block md:hidden lg:block"
            >
              <span
                ref={titulo}
                className={cn(
                  "inline whitespace-nowrap font-display text-sm font-semibold tracking-tight",
                  panelOpen
                    ? "text-white"
                    : "text-primary-900 dark:text-primary-50",
                )}
              >
                {t("brand.name")}
              </span>
            </motion.div>
          </Link>

          <motion.div
            layout="size"
            initial={false}
            animate={{
              maxWidth: panelOpen || isMobileScrolledCompact ? 0 : 960,
              opacity: panelOpen || isMobileScrolledCompact ? 0 : 1,
              marginInline: panelOpen || isMobileScrolledCompact ? 0 : 8,
            }}
            transition={NAV_CONTENT_SPRING}
            className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-hidden md:flex"
            style={{
              pointerEvents:
                panelOpen || isMobileScrolledCompact ? "none" : "auto",
            }}
          >
            {desktopLinks.map(({ text, href }) => (
              <Link
                key={href}
                href={href}
                data-station={
                  in3DHome && href.startsWith("/#")
                    ? href.split("#")[1]
                    : undefined
                }
                aria-haspopup={
                  in3DHome && href.startsWith("/#") ? "dialog" : undefined
                }
                onClick={
                  href.startsWith("/#")
                    ? (e) => handleSectionClick(e, href)
                    : undefined
                }
                className={cn(
                  navLinkClass,
                  "inline-flex items-center whitespace-nowrap",
                  isActive(href)
                    ? "text-primary-900 dark:text-primary-50"
                    : "text-primary-800 hover:text-primary-950 dark:text-primary-200 dark:hover:text-primary-50",
                )}
              >
                <span className="relative z-10">{text}</span>
                {isActive(href) && (
                  <motion.span
                    layoutId="navbar-active"
                    className="absolute inset-x-2 bottom-1 h-px bg-accent-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </motion.div>

          <motion.div
            layout="size"
            initial={false}
            animate={{
              maxWidth: panelOpen ? 0 : isMobileScrolledCompact ? 44 : 420,
              opacity: panelOpen ? 0 : 1,
              marginLeft: panelOpen ? 0 : isMobileScrolledCompact ? 0 : 8,
            }}
            transition={NAV_CONTENT_SPRING}
            className={cn(
              "flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2",
              panelOpen ? "overflow-hidden" : "overflow-visible",
            )}
            style={{ pointerEvents: panelOpen ? "none" : "auto" }}
          >
            {!isMobileScrolledCompact && (
              <div className="hidden items-center sm:flex">
                <LanguageSwitcher />
                <span
                  aria-hidden
                  className="mx-1.5 h-3.5 w-px bg-white/30 dark:bg-white/15"
                />
                <ThemeToggle />
              </div>
            )}

            {!isMobileScrolledCompact && (
              <Button
                asChild
                variant="accent"
                size="xl"
                rounded="pill"
                className="hidden px-4 text-[13px] font-semibold tracking-wide md:inline-flex"
              >
                <Link href="/contact" onClick={() => setIs3D(false)}>
                  {t("contact")}
                </Link>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="iconLg"
              rounded="full"
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                isMobileScrolledCompact
                  ? "inline-flex"
                  : "inline-flex md:hidden",
              )}
              aria-expanded={isOpen}
              aria-label={isOpen ? t("closeMenu") : t("openMenu")}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.span
                    key="close"
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.15 }}
                    className="flex"
                  >
                    <RxCross2 className="text-lg" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ opacity: 0, rotate: 90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: -90 }}
                    transition={{ duration: 0.15 }}
                    className="flex"
                  >
                    <FaBars className="text-base" />
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "fixed inset-0 z-40 flex h-dvh flex-col md:hidden",
              overDarkScene && "dark",
            )}
          >
            <div
              aria-hidden
              className="absolute inset-0 bg-white/80 backdrop-blur-2xl backdrop-saturate-150 dark:bg-black/80"
            />

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.05,
              }}
              className="relative flex min-h-0 flex-1 flex-col px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24"
            >
              <ul className="flex flex-1 flex-col justify-center gap-1">
                {links.map(({ text, href, icon }, index) => (
                  <motion.li
                    key={href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{
                      duration: 0.25,
                      delay: 0.08 + index * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Button
                      asChild
                      variant={isActive(href) ? "accent" : "outline"}
                      size="xl"
                      rounded="xl"
                      className="h-auto min-h-11 w-full justify-start gap-4 px-3 py-3 text-base"
                    >
                      <Link
                        href={href}
                        data-station={
                          in3DHome && (href === "/" || href.startsWith("/#"))
                            ? href === "/"
                              ? "welcome"
                              : href.split("#")[1]
                            : undefined
                        }
                        onClick={
                          in3DHome && (href === "/" || href.startsWith("/#"))
                            ? (e) => handleSectionClick(e, href)
                            : href.startsWith("/#")
                              ? (e) => handleSectionClick(e, href)
                              : () => setIsOpen(false)
                        }
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-full text-base",
                            isActive(href)
                              ? "bg-white/20 text-white"
                              : "bg-white/25 text-primary-700 dark:bg-white/10 dark:text-primary-200",
                          )}
                        >
                          {icon}
                        </span>
                        {text}
                        {isActive(href) && (
                          <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                        )}
                      </Link>
                    </Button>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{
                  duration: 0.25,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-auto flex items-center justify-between border-t border-white/25 pt-6 dark:border-white/10"
              >
                <div className="flex items-center gap-1">
                  <LanguageSwitcher />
                  <span
                    aria-hidden
                    className="mx-1 h-3.5 w-px bg-white/30 dark:bg-white/15"
                  />
                  <ThemeToggle />
                </div>
                <Button asChild variant="accent" size="xl" rounded="pill">
                  <Link href="/contact" onClick={() => setIsOpen(false)}>
                    {t("contact")}
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
