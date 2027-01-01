"use client";
import { useTranslations } from "next-intl";
import DescriptionReveal from "@/components/DescriptionReveal";
import Reveal from "@/components/Reveal";
import ProjectsCarousel from "@/components/ProjectsCarousel";
import ProjectsFetchError from "@/components/ProjectsFetchError";
import ProjectsSectionSkeleton from "@/components/skeletons/ProjectsSectionSkeleton";
import { useProjects } from "@/hooks/useProjects";
import { FaGithub, FaExclamationTriangle } from "react-icons/fa";

export default function WrappedProjects() {
  return <Projects />;
}

function Projects() {
  const t = useTranslations();
  const { projects, hasFetchError, isLoading, retry } = useProjects();

  if (isLoading) {
    return <ProjectsSectionSkeleton label={t("projects.loading")} />;
  }
  return (
    <div className="flex w-full max-w-none flex-col items-center md:px-4">
      <div className="relative z-10 flex w-full shrink-0 flex-col items-center gap-2 text-center">
        <Reveal animationType="slideDown" duration={1} easing="backOut">
          <div className="mx-auto flex w-full max-w-[calc(100vw-13rem)] flex-wrap items-center justify-center gap-3 sm:max-w-[calc(100vw-18rem)]">
            <FaGithub
              aria-hidden
              className="shrink-0 text-3xl text-accent-500"
            />
            <h2 className="min-w-0 w-fit max-w-full text-balance bg-gradient-to-r from-gray-800 via-accent-500 to-gray-900 bg-clip-text text-3xl font-bold text-transparent md:text-4xl dark:from-primary-100 dark:via-accent-400 dark:to-primary-200">
              {t("projects.title")}
            </h2>
          </div>
        </Reveal>
        <DescriptionReveal className="mx-auto max-w-3xl text-sm leading-snug text-gray-800 md:text-base dark:text-primary-200">
          {t("projects.subtitle")}
        </DescriptionReveal>
        {projects.length > 0 && (
          <Reveal
            animationType="fadeUp"
            delay={0.3}
            duration={0.6}
            easing="easeOut"
          >
            <div className="surface-3d-chip inline-flex items-center gap-2 rounded-full bg-accent-500/10 px-3 py-1.5 dark:bg-accent-500/20">
              {hasFetchError ? (
                <FaExclamationTriangle
                  aria-hidden
                  className="text-accent-600 dark:text-accent-300"
                />
              ) : (
                <FaGithub
                  aria-hidden
                  className="text-accent-600 dark:text-accent-300"
                />
              )}
              <span className="text-sm text-gray-800 dark:text-primary-200">
                {t(
                  hasFetchError ? "projects.fallbackCount" : "projects.count",
                  {
                    count: projects.length,
                    plural: projects.length !== 1 ? "s" : "",
                  },
                )}
              </span>
            </div>
          </Reveal>
        )}
      </div>

      <Reveal
        animationType="fadeUp"
        delay={0.2}
        duration={0.6}
        easing="easeOut"
        className="mt-4 flex w-full flex-col items-center"
      >
        {projects.length === 0 && !hasFetchError && (
          <div className="py-12 text-center">
            <p className="text-lg text-gray-800 dark:text-primary-200">
              {t("projects.noProjects")}
            </p>
            <p className="mt-2 text-sm text-gray-700 dark:text-primary-300">
              {t("projects.noProjectsSubtitle")}
            </p>
          </div>
        )}
        {hasFetchError && (
          <ProjectsFetchError onRetry={retry} className="mb-4" />
        )}
        {projects.length > 0 && <ProjectsCarousel projects={projects} />}
      </Reveal>
    </div>
  );
}
