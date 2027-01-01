"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { unstable_ViewTransition as ViewTransition } from "react";
import { useTranslations } from "next-intl";

// COMPONENTS
import BackgroundBlur from "@/components/BackgroundBlur";
import DescriptionReveal from "@/components/DescriptionReveal";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";

export default function Presentation() {
  const t = useTranslations();

  return (
    <section className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 text-center">
      {/* Synthetic "Video" Mesh Gradient (Reliable & Premium) */}

      <div className="relative z-10 space-y-5 md:space-y-8">
        {/* Central Avatar/Icon Element */}
        <Reveal animationType="scale" duration={1.2} easing="backOut">
          <div className="relative inline-block">
            <ViewTransition name="Wilson-avatar">
              <div className="relative group">
                <Image
                  src="/Wilson.png"
                  alt={t("navigation.brand.name")}
                  width={200}
                  height={200}
                  className="relative rounded-full w-40 h-40 md:w-52 md:h-52 object-cover surface-3d-circle transition-transform duration-500 group-hover:scale-105"
                  priority
                />
              </div>
            </ViewTransition>
          </div>
        </Reveal>

        {/* Text Content */}
        <div className="space-y-6 max-w-3xl mx-auto">
          <Reveal animationType="fadeUp" delay={0.2} duration={1}>
            <h1 className="mx-auto w-fit max-w-[calc(100vw-13rem)] text-balance text-4xl font-bold font-display tracking-tight leading-[1.1] text-gray-900 sm:max-w-[calc(100vw-18rem)] sm:text-5xl lg:text-7xl dark:text-white">
              {t("home.name")}
            </h1>
          </Reveal>

          <Reveal animationType="fadeUp" delay={0.4} duration={1}>
            <h2 className="mx-auto w-fit max-w-[calc(100vw-13rem)] text-balance text-lg font-medium text-gray-700 sm:max-w-[calc(100vw-18rem)] sm:text-xl lg:text-2xl dark:text-primary-300">
              {t("home.title")}
            </h2>
          </Reveal>

          <DescriptionReveal
            duration={1}
            className="mx-auto max-w-2xl text-base leading-relaxed text-gray-800 sm:text-lg dark:text-primary-200"
          >
            {t("home.description", { location: t("home.location") })}
          </DescriptionReveal>
        </div>

        {/* Action Buttons */}
        <Reveal animationType="scale" delay={0.8} duration={0.8}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 sm:gap-4 md:pt-6">
            <Button asChild variant="default" size="xl" rounded="xl">
              <Link href="#projects">{t("home.viewWork")}</Link>
            </Button>
            <Button asChild variant="outline" size="xl" rounded="xl">
              <Link href="#about">{t("home.learnMore")}</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
