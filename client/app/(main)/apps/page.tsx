"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FaCode, FaFileAlt, FaFingerprint, FaQrcode } from "react-icons/fa";

export default function AppsPage() {
  const t = useTranslations("appsContent");

  const apps = [
    {
      title: t("lorem.title"),
      description: t("lorem.description"),
      href: "/lorem",
      icon: <FaFileAlt className="text-xl" aria-hidden />,
    },
    {
      title: t("json.title"),
      description: t("json.description"),
      href: "/json/formatter",
      icon: <FaCode className="text-xl" aria-hidden />,
    },
    {
      title: t("uuid.title"),
      description: t("uuid.description"),
      href: "/uuid-generator",
      icon: <FaFingerprint className="text-xl" aria-hidden />,
    },
    {
      title: t("qr.title"),
      description: t("qr.description"),
      href: "/qr-generator",
      icon: <FaQrcode className="text-xl" aria-hidden />,
    },
  ];

  return (
    <div className="relative pt-24 pb-40 pl-6 pr-[7.5rem] selection:bg-slate-300 selection:text-black md:pt-28 md:pb-44 md:pl-12 md:pr-32">
      <div className="mx-auto max-w-5xl space-y-6 md:space-y-10">
        <header className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-gray-950 md:text-4xl dark:text-white">
            {t("title")}
          </h1>
          <p className="text-base leading-relaxed text-gray-600 dark:text-primary-300">
            {t("subtitle")}
          </p>
        </header>

        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {apps.map((app) => (
            <li key={app.href}>
              <Button
                asChild
                variant="outline"
                rounded="xl"
                className="h-full min-h-11 w-full flex-col items-start justify-start gap-0 whitespace-normal p-6 text-left"
              >
                <Link href={app.href}>
                  <span className="surface-3d mb-4 flex size-11 items-center justify-center rounded-lg bg-white text-gray-800 dark:bg-white/[0.03] dark:text-white">
                    {app.icon}
                  </span>
                  <h2 className="font-display text-xl font-semibold text-gray-950 dark:text-white">
                    {app.title}
                  </h2>
                  <p className="mt-2 flex-grow text-sm leading-relaxed text-gray-600 dark:text-primary-300">
                    {app.description}
                  </p>
                  <span className="mt-5 text-sm font-medium text-gray-950 dark:text-white">
                    {t("openTool")}
                  </span>
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
