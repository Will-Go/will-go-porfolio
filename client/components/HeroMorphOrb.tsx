"use client";

import { motion, useScroll, useTransform } from "framer-motion";

export default function HeroMorphOrb() {
  const { scrollYProgress } = useScroll();

  const x = useTransform(scrollYProgress, [0, 1], ["-10vw", "88vw"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.4]);

  return (
    <motion.div
      aria-hidden
      className="hero-morph-orb animate-fade-in"
      style={{ x, y: "-50%", scale }}
    >
      <div className="hero-morph-orb__glow" />
    </motion.div>
  );
}
