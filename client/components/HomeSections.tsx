"use client";

import { Suspense } from "react";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Reveal from "@/components/Reveal";
import FadeInOut from "@/components/FadeInOut";
import Education from "@/components/Education";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Presentation from "@/components/Presentation";
import HeroMorphOrb from "@/components/HeroMorphOrb";
import SectionSkeleton from "@/components/skeletons/SectionSkeleton";
import { cn } from "@/utils/cn";

// Sections grow with their content. The padding keeps content clear of the
// fixed navbar above and of the chat launcher below.
// Top padding is at least 6rem so a snapped heading stays below the navbar
// (about 4.8rem) with room to spare after section navigation.
// Bottom padding clears the Wilson head (~7.5rem) plus the 1rem corner inset
// and an 8px gap, so the last chips and controls can scroll fully above it.
const sectionShellClass =
  "relative flex min-h-dvh w-full flex-col items-center justify-center overflow-visible pt-24 pb-40 snap-start max-md:justify-start md:pt-28 md:pb-44";

// Tall sections keep chips and cards out of the launcher column on the right.
const launcherClearClass = "pr-[6.5rem] md:pr-28";

const fadeShellClass = "flex w-full flex-col justify-center";

export default function HomeSections() {
  return (
    <>
      <div className="relative animate-fade-in overflow-x-clip px-4 pb-16 selection:bg-slate-300 selection:text-black md:px-8 md:pb-16">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <HeroMorphOrb />
        </div>
        <div className="relative flex flex-col">
          <section id="home" data-snap-section className={sectionShellClass}>
            <FadeInOut
              distance={80}
              threshold={2}
              className={cn(fadeShellClass, "relative z-10")}
            >
              <Reveal
                animationType="fadeIn"
                duration={0.8}
                easing="easeOut"
                threshold={0.1}
              >
                <Presentation />
              </Reveal>
            </FadeInOut>
          </section>
          <section
            id="about"
            data-snap-section
            className={cn(sectionShellClass, launcherClearClass)}
          >
            <FadeInOut distance={20} threshold={2} className={fadeShellClass}>
              <Reveal
                animationType="fadeIn"
                duration={0.8}
                easing="easeOut"
                className="w-full"
              >
                <About />
              </Reveal>
            </FadeInOut>
          </section>
          <section
            id="projects"
            data-snap-section
            className={cn(sectionShellClass, launcherClearClass)}
          >
            <FadeInOut distance={20} threshold={0.1} className={fadeShellClass}>
              <Reveal
                animationType="fadeIn"
                duration={0.6}
                easing="easeOut"
                className="w-full"
              >
                <Suspense fallback={<SectionSkeleton />}>
                  <Projects />
                </Suspense>
              </Reveal>
            </FadeInOut>
          </section>
          <section
            id="skills"
            data-snap-section
            className={cn(sectionShellClass, launcherClearClass)}
          >
            <FadeInOut distance={30} threshold={0.1} className={fadeShellClass}>
              <Reveal
                animationType="slideLeft"
                duration={0.8}
                easing="easeOut"
                distance={30}
                className="w-full"
              >
                <Suspense fallback={<SectionSkeleton />}>
                  <Skills />
                </Suspense>
              </Reveal>
            </FadeInOut>
          </section>
          <section
            id="education"
            data-snap-section
            className={cn(sectionShellClass, launcherClearClass)}
          >
            <FadeInOut distance={30} threshold={0.1} className={fadeShellClass}>
              <Reveal
                animationType="slideRight"
                duration={0.8}
                easing="easeOut"
                distance={30}
                className="flex h-full w-full flex-col justify-center"
              >
                <Education />
              </Reveal>
            </FadeInOut>
          </section>
          <section
            id="experience"
            data-snap-section
            className={cn(sectionShellClass, launcherClearClass)}
          >
            <div className="relative w-full">
              <Experience />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
