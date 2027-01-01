"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Locale } from "@/i18n/config";
import { setUserLocale } from "@/i18n/services";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { HiOutlineGlobeAlt } from "react-icons/hi2";
import { IoChevronDown } from "react-icons/io5";

const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
];

export interface LanguageSwitcherProps {
  compact?: boolean;
}

export default function LanguageSwitcher({
  compact = false,
}: LanguageSwitcherProps) {
  const locale = useLocale();
  const t = useTranslations("navigation");
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const optionSize = compact && !isPhone ? "default" : "xl";

  const onSelectChange = (value: string) => {
    const nextLocale = value as Locale;
    startTransition(() => {
      setUserLocale(nextLocale);
    });
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsPhone(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        !listRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside);
    return () =>
      document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const getOptions = () => [
      ...(listRef.current?.querySelectorAll("button") ?? []),
    ];
    const selected = getOptions().find(
      (o) => o.getAttribute("aria-selected") === "true",
    );
    (selected ?? getOptions()[0])?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const options = getOptions();
        const current = options.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const step = event.key === "ArrowDown" ? 1 : -1;
        options[(current + step + options.length) % options.length]?.focus();
        return;
      }
      if (event.key === "Tab") {
        setIsOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const activeLanguage = languages.find((l) => l.value === locale);

  const list = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={listRef}
          role="listbox"
          aria-label={t("language")}
          initial={
            isPhone
              ? { opacity: 0, y: 24 }
              : { opacity: 0, y: -10, scale: 0.95 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            isPhone ? { opacity: 0, y: 24 } : { opacity: 0, y: 10, scale: 0.95 }
          }
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={cn(
            "surface-3d z-[60] overflow-visible bg-white/95 backdrop-blur-xl dark:bg-primary-950/95",
            isPhone
              ? cn(
                  "fixed inset-x-0 bottom-0 rounded-t-2xl bg-white p-3 pb-[max(1rem,env(safe-area-inset-bottom))] dark:bg-primary-950",
                  process.env.NODE_ENV === "development" && "pb-20",
                )
              : "absolute right-0 top-full mt-2 w-36 rounded-xl",
          )}
        >
          <div className="p-1">
            {languages.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                variant={locale === value ? "secondary" : "ghost"}
                size={optionSize}
                rounded="lg"
                role="option"
                lang={value}
                aria-selected={locale === value}
                onClick={() => onSelectChange(value)}
                className="w-full justify-between px-3 font-medium"
              >
                <span className="font-display">{label}</span>
                {locale === value && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="w-1 h-1 rounded-full bg-accent-500"
                  />
                )}
              </Button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative overflow-visible" ref={dropdownRef}>
      <Button
        ref={buttonRef}
        type="button"
        variant="outline"
        size={compact ? "default" : "xl"}
        rounded="xl"
        onClick={() => !isPending && setIsOpen(!isOpen)}
        aria-disabled={isPending}
        aria-label={`${t("language")}: ${activeLanguage?.label ?? locale}`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn("gap-2 px-3", compact && "gap-1.5 px-2.5")}
      >
        <HiOutlineGlobeAlt
          className={cn(
            compact ? "text-base" : "text-lg",
            isPending && "animate-pulse",
          )}
        />
        <span className="hidden lg:block font-display">
          {activeLanguage?.label}
        </span>
        <span className="lg:hidden font-display">{locale.toUpperCase()}</span>
        <IoChevronDown
          className={cn(
            "text-xs transition-transform duration-300",
            isOpen && "rotate-180",
          )}
        />
      </Button>

      {isPhone ? createPortal(list, document.body) : list}
    </div>
  );
}
