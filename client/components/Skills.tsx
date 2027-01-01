"use client";
import { useRef, useEffect, useState } from "react";
import { motion, useInView, useAnimation } from "framer-motion";
import BackgroundBlur from "@/components/BackgroundBlur";
import DescriptionReveal from "@/components/DescriptionReveal";
import Reveal from "@/components/Reveal";
import { useQuery } from "@tanstack/react-query";
import { getSkills, TechSkill } from "@/lib/api/skills";
import { useTranslations } from "next-intl";
import SkillsDialog from "@/components/SkillsDialog";

import { FaCode } from "react-icons/fa";
import SearchInput from "@/components/inputs/SearchInput";
import { HiOutlineEmojiSad } from "react-icons/hi";
import SkillChip from "@/components/SkillChip";
import SkillChipSkeleton from "@/components/skeletons/SkillChipSkeleton";
import SkillsSortOptions, {
  getSkillsOrderBy,
  type SkillsSortOrder,
} from "@/components/SkillsSortOptions";
import { Button } from "@/components/ui/button";

function getDisplayLimit(width: number) {
  if (width >= 1280) return 18;
  if (width >= 1024) return 15;
  if (width >= 640) return 12;
  return 8;
}

function Skills() {
  const t = useTranslations();
  const controls = useAnimation();
  const refSkills = useRef<HTMLHeadingElement | null>(null);
  const isInViewSkills = useInView(refSkills, { once: true });
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<SkillsSortOrder>("default");
  const [displayLimit, setDisplayLimit] = useState(12);

  useEffect(() => {
    const updateLimit = () =>
      setDisplayLimit(getDisplayLimit(window.innerWidth));
    updateLimit();
    window.addEventListener("resize", updateLimit);
    return () => window.removeEventListener("resize", updateLimit);
  }, []);

  const {
    data: skills = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery<TechSkill[]>({
    queryKey: ["skills", sortOrder],
    enabled: isInViewSkills,
    retry: 1,
    queryFn: () => getSkills(getSkillsOrderBy(sortOrder)),
  });

  const filteredSkills = skills.filter((skill) =>
    skill.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const displayedSkills = filteredSkills.slice(0, displayLimit);
  const showLoading =
    !isInViewSkills || isLoading || (isFetching && skills.length === 0);
  const visibleCount = filteredSkills.length;

  useEffect(() => {
    if (isInViewSkills) {
      controls.start({ y: 0, opacity: 1 });
    }
  }, [isInViewSkills, controls]);

  return (
    <div className="relative flex w-full max-w-none flex-col items-center gap-3 md:px-8">
      <BackgroundBlur className="h-96 w-96 opacity-30" />

      <Reveal animationType="slideDown" duration={1} easing="backOut">
        <div className="max-w-4xl text-center">
          <div className="mx-auto flex w-full max-w-[calc(100vw-13rem)] flex-wrap items-center justify-center gap-3 sm:max-w-[calc(100vw-18rem)]">
            <FaCode className="shrink-0 text-3xl text-accent-500" />
            <h2
              className="min-w-0 w-fit max-w-full text-balance bg-gradient-to-r from-gray-800 via-accent-500 to-gray-900 bg-clip-text text-3xl font-bold text-transparent md:text-4xl dark:from-primary-100 dark:via-accent-400 dark:to-primary-200"
              ref={refSkills}
            >
              {t("skills.title")}
            </h2>
          </div>
        </div>
      </Reveal>
      <DescriptionReveal className="mx-auto max-w-2xl text-center text-sm leading-relaxed md:text-base text-gray-800 dark:text-primary-200">
        {t("skills.subtitle")}
      </DescriptionReveal>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative z-50 mx-auto mb-2 flex w-full max-w-md flex-col gap-3 sm:max-w-2xl"
      >
        <SearchInput
          placeholder={t("skills.searchPlaceholder")}
          aria-label={t("skills.searchLabel")}
          value={searchQuery}
          onChange={setSearchQuery}
          containerClassName="!w-full"
        />

        <SkillsSortOptions value={sortOrder} onChange={setSortOrder} />
      </motion.div>

      <Reveal
        animationType="fadeIn"
        delay={0.3}
        duration={1}
        easing="easeOut"
        className="!z-50 "
      >
        <div className="min-h-[120px] w-full max-w-6xl md:min-h-[200px]">
          {isError && (
            <div
              role="alert"
              className="flex min-h-[160px] flex-col items-center justify-center gap-3 text-center md:min-h-[240px]"
            >
              <p className="text-lg font-medium text-gray-900 dark:text-primary-100">
                {t("skills.error")}
              </p>
              <Button
                type="button"
                variant="accent"
                size="xl"
                rounded="pill"
                onClick={() => refetch()}
              >
                {t("skills.retry")}
              </Button>
            </div>
          )}

          {!isError && !showLoading && isInViewSkills && (
            <>
              {displayedSkills.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 justify-items-center gap-3 pb-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {displayedSkills.map((techSkill, i) => (
                      <SkillChip
                        key={i}
                        skill={techSkill}
                        searchQuery={searchQuery}
                        index={i}
                      />
                    ))}
                  </div>

                  {filteredSkills.length > displayLimit && (
                    <div className="mt-4 flex justify-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        rounded="pill"
                        onClick={() => setIsDialogOpen(true)}
                      >
                        {t("skills.seeMore")}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-[160px] flex-col items-center justify-center gap-3 text-gray-800 md:h-[300px] dark:text-primary-200">
                  <HiOutlineEmojiSad className="mb-1 text-5xl text-gray-600 dark:text-primary-300" />
                  <p className="text-lg font-medium">{t("skills.noSkills")}</p>
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xl"
                      rounded="pill"
                      onClick={() => setSearchQuery("")}
                    >
                      {t("skills.clearSearch")}
                    </Button>
                  )}
                </div>
              )}
            </>
          )}

          {!isError && showLoading && (
            <div className="grid grid-cols-2 justify-items-center gap-3 pb-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {Array.from({ length: displayLimit }).map((_, i) => (
                <SkillChipSkeleton key={i} index={i} />
              ))}
            </div>
          )}
        </div>
      </Reveal>

      <SkillsDialog isOpen={isDialogOpen} setIsOpen={setIsDialogOpen} />

      <Reveal animationType="scale" delay={0.6} duration={0.8} easing="backOut">
        <div className="flex items-center gap-2 text-sm">
          <span
            aria-live="polite"
            className="surface-3d-chip rounded-full bg-accent-500/10 px-3 py-1.5 text-gray-900 dark:bg-accent-500/20 dark:text-blue-200"
          >
            {isError
              ? t("skills.technologiesUnavailable")
              : showLoading
                ? t("skills.technologiesLoading")
                : visibleCount === 0
                  ? t("skills.technologiesEmpty")
                  : searchQuery
                    ? t("skills.technologiesFiltered", { count: visibleCount })
                    : t("skills.technologies", { count: visibleCount })}
          </span>
        </div>
      </Reveal>
    </div>
  );
}

export default Skills;
