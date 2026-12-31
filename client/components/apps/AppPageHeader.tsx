"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FaArrowLeft } from "react-icons/fa";

export interface AppPageHeaderProps {
  title: string;
  description?: string;
}

export default function AppPageHeader({
  title,
  description,
}: AppPageHeaderProps) {
  const t = useTranslations("appsContent");

  return (
    <header className="space-y-3">
      <Button asChild variant="outline" size="xl" rounded="pill">
        <Link href="/apps">
          <FaArrowLeft className="size-3.5" aria-hidden />
          {t("backToApps")}
        </Link>
      </Button>
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-gray-950 md:text-4xl dark:text-white">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-base leading-relaxed text-gray-600 dark:text-primary-300">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}
