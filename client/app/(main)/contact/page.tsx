import Image from "next/image";
import BackgroundBlur from "@/components/BackgroundBlur";
import { unstable_ViewTransition as ViewTransition } from "react";
import Reveal from "@/components/Reveal";
import Link from "next/link";
//COMPONENTS
import Card from "@/components/Card";
import CopyText from "@/components/CopyText";
import { Button } from "@/components/ui/button";

//ICONS
import { BiLogoGmail } from "react-icons/bi";
import {
  FaLinkedin,
  FaPhone,
  FaMapMarkerAlt,
  FaArrowRight,
} from "react-icons/fa";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations();

  const contacts = [
    {
      icon: <BiLogoGmail className="text-red-400" />,
      text: "wilsongongwu1@gmail.com",
      label: t("contact.email.label"),
      href: "mailto:wilsongongwu1@gmail.com",
      description: t("contact.email.description", {
        defaultMessage: "Drop me a line anytime",
      }),
    },
    {
      icon: <FaLinkedin className="text-blue-400" />,
      text: "linkedin.com/in/wilsongw60/",
      label: t("contact.linkedin.label"),
      href: "https://linkedin.com/in/wilsongw60/",
      description: t("contact.linkedin.description", {
        defaultMessage: "Let's connect professionally",
      }),
    },
    {
      icon: <FaPhone className="text-green-400" />,
      text: "+506 8735-7137",
      label: t("contact.phone.label", { defaultMessage: "Phone" }),
      href: "tel:+50687357137",
      description: t("contact.phone.description", {
        defaultMessage: "Call me directly",
      }),
    },
    {
      icon: <FaMapMarkerAlt className="text-yellow-400" />,
      text: t("home.location"),
      label: t("contact.location.label", { defaultMessage: "Location" }),
      href: "https://maps.google.com/?q=San+José,+Costa+Rica",
      description: t("contact.location.description", {
        defaultMessage: "Central Time Zone (UTC-6)",
      }),
    },
  ];

  return (
    <div className="relative min-h-screen pt-24 pb-40 pl-6 pr-[7.5rem] md:pt-24 md:pb-44 md:pl-24 md:pr-32 selection:text-black selection:bg-slate-300 overflow-x-hidden animate-fade-in">
      {" "}
      {/* Hero Section */}
      <section className="relative flex flex-col justify-center items-center min-h-[80vh] pb-48 md:flex-row md:pb-0 gap-8 lg:gap-12 w-full max-w-7xl mx-auto">
        {/* IMAGE SECTION - Now on the left */}
        <div className="relative flex-shrink-0 order-2 md:order-1">
          {" "}
          <Reveal
            animationType="rotateIn"
            delay={0.2}
            duration={1}
            easing="backOut"
          >
            <div className="relative">
              <ViewTransition name="Wilson-avatar">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gradient-to-r from-accent-500/20 to-primary-500/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                  <Image
                    src="/Wilson.png"
                    alt={
                      t("navigation.brand.name") +
                      " - " +
                      t("navigation.brand.title")
                    }
                    width={280}
                    height={280}
                    className="surface-3d-circle relative rounded-full w-48 h-48 sm:w-64 sm:h-64 lg:w-72 lg:h-72 object-cover group-hover:scale-105 transition-transform duration-300"
                    priority
                  />
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-accent-500/10 to-transparent"></div>
                </div>
              </ViewTransition>
            </div>
          </Reveal>
        </div>

        {/* TEXT SECTION - Now on the right */}
        <div className="flex-1 max-w-2xl text-center md:text-left space-y-6 order-1 md:order-2">
          {" "}
          <Reveal animationType="slideDown" duration={1.2} easing="backOut">
            <div className="space-y-2">
              <p className="text-accent-600 dark:text-accent-400 text-sm md:text-base font-medium tracking-wider uppercase">
                {t("contact.subtitle")}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-6xl xl:text-7xl font-bold bg-gradient-to-r from-gray-900 via-accent-500 to-gray-800 dark:from-primary-100 dark:via-accent-400 dark:to-primary-200 bg-clip-text text-transparent leading-tight">
                {t("contact.title")}
              </h1>
            </div>
          </Reveal>{" "}
          <Reveal
            animationType="fadeRight"
            delay={0.3}
            duration={1}
            easing="easeOut"
          >
            <h2 className="text-xl sm:text-2xl lg:text-3xl text-gray-700 dark:text-primary-300 font-semibold">
              {t("contact.availability")}
            </h2>
          </Reveal>
          <Reveal delay={0.5}>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-primary-400 leading-relaxed max-w-xl">
              {t("contact.description")}
            </p>
          </Reveal>
          <Reveal
            animationType="scale"
            delay={0.7}
            duration={0.8}
            easing="backOut"
          >
            <div className="flex flex-col sm:flex-row sm:justify-center md:justify-start gap-4 pt-4">
              <Button
                asChild
                variant="accent"
                size="xl"
                rounded="pill"
                className="group px-6"
              >
                <Link href="mailto:wilsongongwu1@gmail.com">
                  {t("contact.getInTouch")}
                  <FaArrowRight className="ml-2 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>

        <BackgroundBlur className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-96 w-96 opacity-30" />
      </section>
      {/* Contact Information Section */}
      <section className="relative w-full max-w-7xl mx-auto py-16">
        <Reveal animationType="flipUp" duration={0.5} easing="backOut">
          <div className="text-center mb-12">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-primary-200 mb-4">
              {t("contact.getInTouch")}
            </h3>
            <p className="text-gray-600 dark:text-primary-400 max-w-2xl mx-auto">
              {t("contact.contactInfo.description", {
                defaultMessage:
                  "Choose your preferred way to reach out. I typically respond within 24 hours.",
              })}
            </p>
          </div>
        </Reveal>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {contacts.map(({ icon, text, label, href, description }, i) => {
            return (
              <Reveal
                key={i}
                animationType={"flipUp"}
                delay={0.5 + i * 0.2}
                duration={0.8}
                easing="backOut"
                distance={50}
              >
                <Card className="surface-3d h-full overflow-visible">
                  <div className="flex h-full flex-col items-center gap-3 p-2 text-center">
                    <Button
                      asChild
                      variant="outline"
                      rounded="xl"
                      className="group h-auto min-h-11 w-full flex-col gap-3 whitespace-normal px-3 py-4"
                    >
                      <Link
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="text-4xl transition-transform duration-300 group-hover:scale-110">
                          {icon}
                        </span>
                        <span className="text-lg font-semibold text-gray-800 dark:text-primary-200">
                          {label}
                        </span>
                        <span className="text-xs text-gray-600 dark:text-primary-400 break-all">
                          {text}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-primary-500">
                          {description}
                        </span>
                      </Link>
                    </Button>
                    <CopyText
                      text={text}
                      tooltipText={t("common.copyItem", { label })}
                    />
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </section>
      {/* Call to Action Section */}
      <section className="relative w-full max-w-4xl mx-auto py-16 text-center">
        <Reveal delay={0.5}>
          <Card className="surface-3d overflow-visible backdrop-blur-sm bg-white/40 dark:bg-primary-900/40">
            <div className="p-8 md:p-12 space-y-6">
              <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-accent-500 to-gray-800 dark:from-primary-100 dark:via-accent-400 dark:to-primary-200 bg-clip-text text-transparent">
                {t("contact.cta.title")}
              </h3>
              <p className="text-gray-600 dark:text-primary-400 text-lg max-w-2xl mx-auto">
                {t("contact.cta.description")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button
                  asChild
                  variant="outline"
                  size="xl"
                  rounded="xl"
                  className="px-8"
                >
                  <Link
                    href="https://linkedin.com/in/wilsongw60/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaLinkedin className="mr-2" />
                    {t("contact.cta.connectLinkedIn")}
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </Reveal>
      </section>
    </div>
  );
}
