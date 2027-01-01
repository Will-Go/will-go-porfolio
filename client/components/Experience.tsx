"use client";
import { useTranslations } from "next-intl";
import { FaBriefcase } from "react-icons/fa";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import DescriptionReveal from "@/components/DescriptionReveal";
import Reveal from "@/components/Reveal";

function Experience() {
  const tExperience = useTranslations("experience");

  return (
    <div className="flex flex-col items-center justify-center gap-6 px-0 py-4 md:px-4 md:py-8">
      <Reveal animationType="slideDown" duration={1} easing="backOut">
        <div className="max-w-4xl text-center">
          <div className="mx-auto flex w-full max-w-[calc(100vw-13rem)] flex-wrap items-center justify-center gap-3 sm:max-w-[calc(100vw-18rem)]">
            <FaBriefcase className="shrink-0 text-3xl text-accent-500" />
            <h2 className="min-w-0 w-fit max-w-full text-balance bg-linear-to-r from-gray-800 via-accent-500 to-gray-900 bg-clip-text text-3xl font-bold text-transparent md:text-4xl dark:from-primary-100 dark:via-accent-400 dark:to-primary-200">
              {tExperience("title")}
            </h2>
          </div>
        </div>
      </Reveal>
      <DescriptionReveal className="mx-auto max-w-2xl text-center text-base leading-relaxed md:text-lg text-gray-800 dark:text-primary-200">
        {tExperience("subtitle")}
      </DescriptionReveal>

      <ExperienceTimeline />
    </div>
  );
}

export default Experience;
