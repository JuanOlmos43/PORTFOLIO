"use client";

import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/animations";
import { useAnimatedSection } from "@/hooks/useAnimatedSection";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PERSONAL } from "@/data/personal";

/* ──────────────────────────────────────────────
   About Section
   ────────────────────────────────────────────── */

export default function About() {
  const { ref, isInView } = useAnimatedSection();

  return (
    <section ref={ref} id="about" className="py-16" aria-label="Sobre mí">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="space-y-16"
      >
        <SectionHeader
          title="Sobre mí"
          subtitle="Perfil y enfoque profesional."
        />

        {/* ── Content ──────────────────────────── */}
        <motion.div
          variants={fadeUp}
          className="rounded-xl border border-zinc-600 bg-zinc-800/50 p-6 sm:p-8"
        >
          <p className="text-base text-zinc-300 leading-relaxed">{PERSONAL.about}</p>
        </motion.div>
      </motion.div>
    </section>
  );
}
