"use client";

import { useCallback, useEffect, useState } from "react";
import ThreeExperience from "@/components/three/Experience";
import WebGLErrorBoundary from "@/components/three/WebGLErrorBoundary";
import HomeSections from "@/components/HomeSections";
import ScrollEdgeBlur from "@/components/ScrollEdgeBlur";
import { useTranslations } from "next-intl";
import { FaCube, FaScroll } from "react-icons/fa";
import { useViewModeStore } from "@/stores/useViewModeStore";
import { usePanelStore } from "@/stores/usePanelStore";
import { Button } from "@/components/ui/button";
import WebGLUnavailableNotice from "@/components/WebGLUnavailableNotice";
import { canCreateWebGL } from "@/utils/canCreateWebGL";

export default function HomePage() {
  const t = useTranslations();
  const is3D = useViewModeStore((state) => state.is3D);
  const setIs3D = useViewModeStore((state) => state.setIs3D);
  const expandedPanel = usePanelStore((state) => state.expandedPanel);
  const closePanel = usePanelStore((state) => state.closePanel);
  const [webglChecked, setWebglChecked] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);

  const leave3D = useCallback(() => {
    closePanel();
    setWebglAvailable(false);
    setIs3D(false);
  }, [closePanel, setIs3D]);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      let available = canCreateWebGL();
      if (!available) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (cancelled) return;
        available = canCreateWebGL();
      }
      if (cancelled) return;
      setWebglAvailable(available);
      setWebglChecked(true);
      if (!available) {
        closePanel();
        setIs3D(false);
      }
    };

    void check();
    return () => {
      cancelled = true;
    };
  }, [closePanel, setIs3D]);

  const show3D = is3D && webglChecked && webglAvailable;
  const showWebglNotice = webglChecked && !webglAvailable;

  useEffect(() => {
    if (show3D) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [show3D]);

  const enter3D = () => {
    if (!canCreateWebGL()) {
      leave3D();
      return;
    }
    setWebglAvailable(true);
    setIs3D(true);
  };

  if (is3D && !webglChecked) {
    return <div className="fixed inset-0 bg-black" aria-hidden />;
  }

  if (show3D) {
    return (
      <div className="relative animate-fade-in overflow-x-clip p-4 selection:bg-slate-300 selection:text-black md:p-12 lg:p-20">
        <WebGLErrorBoundary onError={leave3D}>
          <ThreeExperience onContextLost={leave3D} />
        </WebGLErrorBoundary>
        {!expandedPanel && (
          <Button
            type="button"
            variant="outline"
            size="xl"
            rounded="xl"
            onClick={() => setIs3D(false)}
            className="dark fixed top-24 right-4 z-[36] px-3 text-xs"
            title={t("home.viewWork")}
            aria-label={t("home.viewWork")}
          >
            <FaScroll className="text-accent-400" />
            <span className="hidden sm:inline">{t("home.viewWork")}</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      {showWebglNotice && <WebGLUnavailableNotice />}
      <ScrollEdgeBlur>
        <HomeSections />
      </ScrollEdgeBlur>
      {webglAvailable && (
        <Button
          type="button"
          variant="outline"
          size="xl"
          rounded="xl"
          onClick={enter3D}
          className="fixed top-28 right-4 z-30 px-3 text-xs"
          title={t("home.switchTo3d")}
          aria-label={t("home.view3d")}
        >
          <FaCube className="text-accent-600 dark:text-accent-300" />
          <span className="hidden sm:inline">{t("home.view3d")}</span>
        </Button>
      )}
    </>
  );
}
