"use client";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useViewModeStore } from "@/stores/useViewModeStore";
import { Button } from "@/components/ui/button";
import {
  FaGithub,
  FaLinkedin,
  FaHeart,
  FaCode,
  FaRocket,
} from "react-icons/fa";

interface IFooterProps {
  isMobileOrTablet?: boolean;
}

function Footer({ isMobileOrTablet = false }: IFooterProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const is3D = useViewModeStore((state) => state.is3D);

  if (pathname === "/" && is3D && !isMobileOrTablet) return null;

  const socials = [
    {
      icon: <FaGithub className="text-xl" />,
      link: "https://github.com/Will-Go",
      label: "GitHub",
      hoverColor: "hover:text-primary-950 dark:hover:text-primary-100",
    },
    {
      icon: <FaLinkedin className="text-xl" />,
      link: "https://www.linkedin.com/in/wilsongw60/",
      label: "LinkedIn",
      hoverColor: "hover:text-[#0b66c2]",
    },
  ];

  const quickLinks = [
    { label: t("navigation.about"), href: "/#about" },
    { label: t("navigation.experience"), href: "/#experience" },
    { label: t("navigation.projects"), href: "/#projects" },
    { label: t("navigation.contact"), href: "/contact" },
  ];

  const currentDate = new Date();

  return (
    <footer className="group/footer relative mt-20 overflow-x-clip bg-white dark:bg-transparent dark:bg-gradient-to-br dark:from-primary-950 dark:via-primary-900 dark:to-accent-950/20 border-t border-primary-800/50">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-t  dark:from-primary-950/80! to-transparent"></div>
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/6 h-0.5 transition-all duration-300 ease-in-out group-hover/footer:w-5/6 bg-gradient-to-r from-transparent  via-accent-500! to-transparent"></div>

      <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-24 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Brand Section */}
          <Reveal animationType="fadeRight" duration={0.8} easing="easeOut">
            <div className="text-center md:text-left space-y-3">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
                <FaCode className="text-accent-500 text-lg" />
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 via-accent-500 to-gray-900 dark:from-primary-100 dark:via-accent-400 dark:to-primary-200 bg-clip-text text-transparent">
                  {t("footer.brand")}
                </h3>
              </div>
              <p className="text-gray-800 dark:text-primary-200 text-sm leading-relaxed">
                {t("footer.tagline")}
              </p>
              <div className="flex items-center justify-center md:justify-start gap-1 text-gray-800 dark:text-primary-300 text-xs">
                <span>{t("footer.madeWith")}</span>
                <FaHeart className="text-red-500 text-xs animate-pulse" />
                <span>{t("footer.and")}</span>
                <FaRocket className="text-accent-500 text-xs" />
              </div>
            </div>
          </Reveal>

          {/* Quick Links Section */}
          <Reveal
            animationType="fadeUp"
            delay={0.2}
            duration={0.8}
            easing="easeOut"
          >
            <div className="text-center space-y-3">
              <h4 className="text-gray-900 dark:text-primary-200 font-semibold text-sm uppercase tracking-wider">
                {t("footer.quickLinks")}
              </h4>
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                {quickLinks.map((link, i) => (
                  <Link
                    key={i}
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-gray-800 dark:text-primary-200 hover:text-accent-700 dark:hover:text-accent-300 transition-colors duration-300 hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Social Links Section */}
          <Reveal
            animationType="fadeLeft"
            delay={0.4}
            duration={0.8}
            easing="easeOut"
          >
            <div className="text-center md:text-right space-y-4">
              <h4 className="text-gray-900 dark:text-primary-200 font-semibold text-sm uppercase tracking-wider">
                {t("footer.connect")}
              </h4>
              <div className="flex justify-center md:justify-end gap-4">
                {socials.map(({ icon, link, label, hoverColor }, i) => (
                  <Button
                    key={i}
                    asChild
                    variant="outline"
                    size="iconLg"
                    rounded="full"
                    className={`group relative ${hoverColor}`}
                  >
                    <Link
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                    >
                      <div className="relative">
                        {icon}
                        {/* Tooltip */}
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 md:left-auto md:-right-2 md:translate-x-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <div className="bg-gray-900 dark:bg-primary-900 text-white dark:text-primary-200 text-xs px-2 py-1 rounded border border-gray-700 dark:border-primary-700/60 whitespace-nowrap">
                            {label}
                          </div>
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 md:left-auto md:right-3.5 md:translate-x-0 w-2 h-2 bg-gray-900 dark:bg-primary-900 border-r border-b border-gray-700 dark:border-primary-700/60 rotate-45 -mt-1"></div>
                        </div>
                      </div>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Bottom Section */}
        <Reveal
          animationType="fadeUp"
          delay={0.6}
          duration={0.8}
          easing="easeOut"
        >
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-primary-800/30">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-800 dark:text-primary-300">
              <div className="flex items-center gap-4">
                <span>
                  {t("footer.copyright", { year: currentDate.getFullYear() })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span>{t("footer.builtWith")}</span>
                <div className="w-2 h-2 rounded-full bg-accent-500 animate-pulse"></div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}

export default Footer;
