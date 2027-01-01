"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { FaMoon, FaSun } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { setTheme, theme } = useTheme();
  const t = useTranslations("navigation");
  const [mounted, setMounted] = useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={
          compact
            ? "surface-3d size-9 rounded-2xl bg-white dark:bg-primary-900"
            : "surface-3d size-11 rounded-2xl bg-white dark:bg-primary-900"
        }
      ></div>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={compact ? "icon" : "iconLg"}
      rounded="xl"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="relative text-primary-800 dark:text-primary-200"
      aria-label={t("toggleTheme")}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {theme === "dark" ? (
            <FaSun className={compact ? "text-base" : "text-lg"} />
          ) : (
            <FaMoon className={compact ? "text-base" : "text-lg"} />
          )}
        </motion.div>
      </AnimatePresence>
    </Button>
  );
}
