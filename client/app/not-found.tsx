import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-4 text-center animate-fade-in">
      <div className="surface-3d w-full max-w-lg rounded-2xl bg-white px-6 py-8 pb-10 dark:bg-primary-950">
        <h1 className="text-5xl font-bold mb-4">{t("title")}</h1>
        <h2 className="text-2xl font-semibold mb-2">{t("heading")}</h2>
        <p className="mb-6 text-zinc-400">{t("description")}</p>
        <Button asChild variant="default" size="xl" rounded="xl">
          <Link href="/">{t("goHome")}</Link>
        </Button>
      </div>
    </main>
  );
}
