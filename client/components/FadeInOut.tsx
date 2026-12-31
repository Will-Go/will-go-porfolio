"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/utils/cn";

interface FadeInOutProps {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  threshold?: number;
}

function FadeInOut({
  children,
  className,
  distance = 20,
  threshold = 0.1,
}: FadeInOutProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Share of the scroll range over which the content fills the viewport.
  const [plateau, setPlateau] = useState(0.1);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const height = element.offsetHeight;
      const viewport = window.innerHeight;
      const range = height + viewport;
      // Stay fully visible while the content covers the viewport, plus a margin.
      const covered = Math.max(height - viewport * 0.75, 0) / range / 2;
      setPlateau(Math.min(covered + 0.1, 0.4));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fadeWidth = 0.2 + (distance / 20) * 0.15;
  const thresholdOffset = threshold * 0.15;
  const reach = Math.max(fadeWidth + thresholdOffset, plateau + 0.1);
  const fadeInStart = Math.max(0.5 - reach, 0.02);
  const fadeOutEnd = Math.min(0.5 + reach, 0.98);
  const stops = [fadeInStart, 0.5 - plateau, 0.5 + plateau, fadeOutEnd];

  const scrollOpacity = useTransform(scrollYProgress, stops, [0, 1, 1, 0]);
  const scrollScale = useTransform(scrollYProgress, stops, [0.75, 1, 1, 0.75]);

  return (
    <motion.div
      ref={ref}
      data-motion-reveal
      className={cn("relative", className)}
      style={{ opacity: scrollOpacity, scale: scrollScale }}
    >
      {children}
    </motion.div>
  );
}

export default FadeInOut;
