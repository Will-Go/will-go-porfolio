"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Dialog from "@/components/Dialog";
import SearchInput from "@/components/inputs/SearchInput";
import { HiOutlineEmojiSad } from "react-icons/hi";
import SkillChip from "@/components/SkillChip";

import SkillsSortOptions, {
  getSkillsOrderBy,
  type SkillsSortOrder,
} from "@/components/SkillsSortOptions";
import SkillChipSkeleton from "@/components/skeletons/SkillChipSkeleton";
import { Button } from "@/components/ui/button";
import { getSkills, TechSkill } from "@/lib/api/skills";
import { useQuery } from "@tanstack/react-query";

interface SkillsDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const SkillsDialog = ({ isOpen, setIsOpen }: SkillsDialogProps) => {
  const t = useTranslations();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SkillsSortOrder>("default");

  const {
    data: skills = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<TechSkill[]>({
    queryKey: ["skills", sortOrder],
    queryFn: () => getSkills(getSkillsOrderBy(sortOrder)),
    retry: 1,
    enabled: isOpen,
  });

  const filteredSkills = skills.filter((skill) =>
    skill.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <Dialog
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      title={t("skills.title")}
      description={t("skills.subtitle")}
      size="4xl"
      contentClassName="max-h-[90vh] overflow-y-auto"
    >
      <div className="flex flex-col gap-8 py-4">
        <div className="flex flex-col items-center gap-3">
          <SearchInput
            placeholder={t("skills.searchPlaceholder")}
            aria-label={t("skills.searchLabel")}
            value={searchQuery}
            onChange={setSearchQuery}
            containerClassName="!mx-0 !w-full"
          />
          <SkillsSortOptions value={sortOrder} onChange={setSortOrder} />
        </div>

        {isError && (
          <div
            role="alert"
            className="flex h-[200px] flex-col items-center justify-center gap-3 text-center"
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

        {!isLoading && !isError && (
          <>
            {filteredSkills.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 justify-items-center px-4 pb-1">
                {filteredSkills.map((techSkill, i) => (
                  <SkillChip
                    key={i}
                    skill={techSkill}
                    searchQuery={searchQuery}
                    animate={false} // Dialog doesn't need entrance animation
                    index={i}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] gap-3 text-gray-700 dark:text-primary-300">
                <HiOutlineEmojiSad className="text-5xl text-gray-400 dark:text-primary-400" />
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

        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 justify-items-center pb-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkillChipSkeleton key={i} index={i} />
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default SkillsDialog;
