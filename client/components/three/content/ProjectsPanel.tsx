"use client";

import { useTranslations } from "next-intl";
import { FaGithub } from "react-icons/fa";
import ProjectsCarousel from "@/components/ProjectsCarousel";
import ProjectsSectionSkeleton from "@/components/skeletons/ProjectsSectionSkeleton";
import ProjectsFetchError from "@/components/ProjectsFetchError";
import { useProjects } from "@/hooks/useProjects";

export function ProjectsPanel() {
  const t = useTranslations();

  const { projects, hasFetchError, isLoading, retry } = useProjects();

  if (isLoading) {
    return (
      <div className="flex w-full justify-center py-4">
        <ProjectsSectionSkeleton label={t("projects.loading")} />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-none flex-col items-center justify-center gap-2 py-4 md:px-4">
      <div className="w-full max-w-4xl space-y-4 text-center">
        <div className="mb-6 flex items-center justify-center gap-3">
          <FaGithub className="text-3xl text-accent-500" />
          <h2 className="bg-linear-to-r from-gray-800 via-accent-500 to-gray-900 bg-clip-text text-3xl font-bold text-transparent md:text-4xl dark:from-primary-100 dark:via-accent-400 dark:to-primary-200">
            {t("projects.title")}
          </h2>
        </div>
        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-primary-300">
          {t("projects.subtitle")}
        </p>
      </div>

      {projects.length > 0 && (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-4 py-2 dark:bg-accent-500/20">
            <FaGithub className="text-accent-400" />
            <span className="text-sm text-gray-600 dark:text-primary-300">
              {t(hasFetchError ? "projects.fallbackCount" : "projects.count", {
                count: projects.length,
                plural: projects.length !== 1 ? "s" : "",
              })}
            </span>
          </div>
        </div>
      )}

      {projects.length === 0 && !hasFetchError && (
        <div className="py-12 text-center">
          <p className="text-lg text-gray-500 dark:text-primary-400">
            {t("projects.noProjects")}
          </p>
          <p className="mt-2 text-sm text-gray-400 dark:text-primary-500">
            {t("projects.noProjectsSubtitle")}
          </p>
        </div>
      )}

      {hasFetchError && <ProjectsFetchError onRetry={retry} className="mt-4" />}

      {projects.length > 0 && (
        <div className="w-full mt-6">
          <ProjectsCarousel projects={projects} />
        </div>
      )}
    </div>
  );
}
