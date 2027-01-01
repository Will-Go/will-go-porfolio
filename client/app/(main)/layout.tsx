import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";

import Navbar from "@/components/Navbar";

import Footer from "@/components/Footer";

import ParticlesWrapper from "@/wrapper/ParticlesWrapper";

import ChatBotProvider from "@/context/ChatBotProvider";

import ChatBubble from "@/components/ChatBubble";
import { Button } from "@/components/ui/button";

import LenisWrapper from "@/wrapper/LenisWrapper";

import { isMobileOrTabletDevice } from "@/utils/isMobileOrTabletDevice";

export default async function Layout({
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
      <LenisWrapper>
        <Button asChild variant="accent" rounded="pill" className="skip-link">
          <a href="#main-content">{t("skipToContent")}</a>
        </Button>
        <Navbar isMobileOrTablet={isMobileOrTablet} />

        <ChatBotProvider>
          <main id="main-content" className="min-h-screen" tabIndex={-1}>
            {children}
          </main>
          <ChatBubble isMobileOrTablet={isMobileOrTablet} />
        </ChatBotProvider>

        <Footer isMobileOrTablet={isMobileOrTablet} />
      </LenisWrapper>
    </ParticlesWrapper>
  );
}
