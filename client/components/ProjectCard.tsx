"use client";

import Card from "./Card";
import Link from "next/link";
import TextDisplayer from "./TextDisplayer";
import { type MotionProps } from "framer-motion";
import { formatDate } from "@/utils/dateFormatter";
import type Project from "@/interfaces/IProject";
import { firstLetterCap } from "@/utils/firstLetterCap";
import { useTranslations, useLocale } from "next-intl";
import { CATEGORY_LABELS_ES } from "@/content/projectTranslations";
import { cn } from "@/utils/cn";

import {
  FaGithub,
  FaExternalLinkAlt,
  FaCalendarAlt,
  FaCode,
  FaTags,
} from "react-icons/fa";

const MAX_TECHNOLOGIES = 6;

const titleClass =
  "line-clamp-3 text-base leading-snug font-bold tracking-tight break-words text-gray-900 dark:text-primary-100";
const linkClass =
  "group/link inline-flex min-h-11 items-center gap-2.5 rounded-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
const groupLabelClass =
  "flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-700 uppercase dark:text-primary-200";

export interface ProjectCardProps extends Project, MotionProps {
  index: number;
  isActive?: boolean;
}

export default function ProjectCard({
  index,
  isActive = false,
  name,
  description,
  descriptionEs,
  categories,
  technologies,
  repoUrl,
  url,
  created_at,
  ...motionProps
}: Readonly<ProjectCardProps>) {
  const t = useTranslations();
  const locale = useLocale();
  const projectNumber = String(index + 1).padStart(2, "0");
  const isSpanish = locale === "es";
  const displayDescription =
    isSpanish && descriptionEs ? descriptionEs : description;
  const href = repoUrl || url;

  return (
    <Card
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden border p-0 transition-colors duration-500",
        isActive
          ? "border-accent-500/50 bg-white shadow-[0_24px_60px_-20px_rgba(1,65,255,0.35)] dark:border-accent-500/40 dark:bg-primary-900 dark:shadow-[0_24px_60px_-20px_rgba(1,65,255,0.25)]"
          : "cursor-pointer border-gray-200/80 bg-white/95 hover:border-accent-500/30 dark:border-primary-700/40 dark:bg-primary-900/70",
      )}
      {...motionProps}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity duration-500",
          isActive && "opacity-100",
        )}
      >
        <div className="absolute -top-12 -right-12 h-28 w-28 rounded-full bg-accent-500/15 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-accent-500/10 blur-2xl" />
      </div>

      <div className="relative flex flex-1 flex-col px-4 py-3 sm:px-5 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex min-h-11 min-w-0 flex-1 items-center not-italic">
            {href ? (
              <Link
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? undefined : -1}
                className={linkClass}
              >
                {repoUrl && (
                  <FaGithub
                    aria-hidden
                    className="shrink-0 text-accent-500 dark:text-accent-300"
                  />
                )}
                <span
                  className={cn(
                    titleClass,
                    "group-hover/link:text-accent-600 dark:group-hover/link:text-accent-200",
                  )}
                >
                  {name}
                </span>
                <FaExternalLinkAlt
                  aria-hidden
                  className="shrink-0 text-xs opacity-60 transition-all duration-300 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                />
              </Link>
            ) : (
              <span className={titleClass}>{name}</span>
            )}
          </h3>
          <span
            className={cn(
              "shrink-0 font-mono text-xs tracking-[0.2em] transition-colors duration-300",
              isActive
                ? "text-accent-600 dark:text-accent-200"
                : "text-gray-500 dark:text-primary-400",
            )}
          >
            {projectNumber}
          </span>
        </div>

        {created_at && (
          <div className="mt-1 mb-2 flex items-center gap-2 text-xs text-gray-600 dark:text-primary-300">
            <FaCalendarAlt
              aria-hidden
              className="shrink-0 text-accent-500 dark:text-accent-300"
            />
            <span>
              {t("projects.projectCard.created")}{" "}
              {formatDate(created_at, locale)}
            </span>
          </div>
        )}

        <div data-project-description className="mb-3">
          {displayDescription ? (
            <TextDisplayer
              text={displayDescription}
              numClamp={3}
              disabled={!isActive}
              className="text-sm leading-5 text-gray-700 dark:text-primary-200"
            />
          ) : (
            <p className="text-sm text-gray-600 dark:text-primary-300">
              {t("projects.projectCard.noDescription")}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-2.5">
          {categories.length > 0 && (
            <div data-project-categories className="space-y-1.5">
              <div className={groupLabelClass}>
                <FaTags
                  aria-hidden
                  className="text-accent-500 dark:text-accent-300"
                />
                <span>
                  {categories.length === 1
                    ? t("projects.projectCard.category")
                    : t("projects.projectCard.categories")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {categories.map((category, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-full border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-xs font-medium text-blue-800 transition-colors duration-300 dark:border-blue-700/50 dark:bg-blue-950/40 dark:text-blue-200"
                  >
                    {(isSpanish && CATEGORY_LABELS_ES[category]) ||
                      firstLetterCap(category)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {technologies.length > 0 && (
            <div data-project-technologies className="space-y-1.5">
              <div className={groupLabelClass}>
                <FaCode
                  aria-hidden
                  className="text-accent-500 dark:text-accent-300"
                />
                <span>
                  {technologies.length === 1
                    ? t("projects.projectCard.technology")
                    : t("projects.projectCard.technologies")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {technologies
                  .slice(0, MAX_TECHNOLOGIES)
                  .map((technology, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-full border border-gray-200/80 bg-gray-50/90 px-2 py-0.5 text-xs font-medium text-gray-700 transition-colors duration-300 dark:border-primary-700/50 dark:bg-primary-950/50 dark:text-primary-200"
                    >
                      {firstLetterCap(technology)}
                    </span>
                  ))}
                {technologies.length > MAX_TECHNOLOGIES && (
                  <span className="inline-flex items-center px-1 py-0.5 text-xs font-medium text-gray-600 dark:text-primary-300">
                    +{technologies.length - MAX_TECHNOLOGIES}
                  </span>
                )}
              </div>
            </div>
          )}

          <div
            aria-hidden
            className={cn(
              "h-0.5 w-full origin-left scale-x-0 rounded-full bg-linear-to-r from-accent-500 to-accent-600 transition-transform duration-500",
              isActive ? "scale-x-100" : "group-hover:scale-x-100",
            )}
          />
        </div>
      </div>
    </Card>
  );
}
