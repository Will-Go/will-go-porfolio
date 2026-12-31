import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ParticlesWrapper from "@/wrapper/ParticlesWrapper";
import { Button } from "@/components/ui/button";
import { isMobileOrTabletDevice } from "@/utils/isMobileOrTabletDevice";

export default async function AppsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") ?? "";
  const isMobileOrTablet = isMobileOrTabletDevice(userAgent);
  const t = await getTranslations("common");

  return (
    <ParticlesWrapper>
      <Button asChild variant="accent" rounded="pill" className="skip-link">
        <a href="#main-content">{t("skipToContent")}</a>
      </Button>
      <Navbar isMobileOrTablet={isMobileOrTablet} />
      <main id="main-content" className="min-h-screen pt-24" tabIndex={-1}>
        {children}
      </main>
      <Footer isMobileOrTablet={isMobileOrTablet} />
    </ParticlesWrapper>
  );
}
