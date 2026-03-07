"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import {
  Upload,
  Search,
  Zap,
  CheckCircle2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload",
    subtitle: "Patient Data",
    description:
      "Import anonymized patient profiles via CSV or manual entry. Demographics, diagnoses, lab values, and medications — structured and queryable in seconds.",
    detail: "CSV · JSON · Manual entry · Fully anonymized",
    tags: ["CSV Import", "EHR Sync", "Anonymized"],
  },
  {
    number: "02",
    icon: Search,
    title: "Discover",
    subtitle: "Live Trials",
    description:
      "Real-time trial data from ClinicalTrials.gov. 15,000+ active studies across oncology, cardiology, neurology, and more — indexed and filterable.",
    detail: "Phase · Condition · Sponsor · Location",
    tags: ["ClinicalTrials.gov", "15k+ Trials", "Live API"],
  },
  {
    number: "03",
    icon: Zap,
    title: "Score",
    subtitle: "AI Eligibility",
    description:
      "Groq-powered Llama 3.3-70B parses free-text criteria into structured rules, then scores every patient-trial pair with full per-criterion explainability.",
    detail: "Pass · Fail · Uncertain · Per-criterion breakdown",
    tags: ["Groq Llama 3.3", "Structured Rules", "Explainable AI"],
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Review",
    subtitle: "Ranked Matches",
    description:
      "Browse ranked matches with animated score rings, pass/fail breakdowns, nearest trial sites, and one-click enrollment — export as CSV or PDF.",
    detail: "Score rings · Geo filter · Export",
    tags: ["Score Rings", "Geo Filter", "Export"],
  },
];

function StepCard({
  step,
  index,
}: {
  step: (typeof steps)[0];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const Icon = step.icon;

  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.7,
        delay: index * 0.12,
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* giant number watermark */}
      <div className="absolute -top-8 -left-2 pointer-events-none select-none">
        <span
          className="text-[8rem] font-black leading-none tracking-tighter transition-colors duration-500"
          style={{ color: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)" }}
        >
          {step.number}
        </span>
      </div>

      {/* glass card */}
      <div
        className="relative bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-6 md:p-8 shadow-[0_8px_40px_rgba(0,0,0,0.3)] transition-all duration-500 cursor-pointer overflow-hidden"
        style={{
          transform: hovered ? "translateY(-4px)" : "translateY(0)",
        }}
      >
        {/* subtle gradient overlay on hover */}
        <div
          className="absolute inset-0 rounded-3xl transition-opacity duration-500 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 60%)",
            opacity: hovered ? 1 : 0,
          }}
        />

        <div className="relative z-10">
          {/* top row: icon + tags */}
          <div className="flex items-start justify-between mb-6">
            <div
              className="w-12 h-12 rounded-2xl bg-white/[0.06] backdrop-blur-sm border border-white/[0.1] flex items-center justify-center shadow-sm transition-transform duration-500"
              style={{ transform: hovered ? "scale(1.08) rotate(-3deg)" : "scale(1)" }}
            >
              <Icon className="w-5 h-5 text-white/70" strokeWidth={1.6} />
            </div>
            <div className="flex gap-1.5">
              {step.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="text-[0.58rem] font-medium px-2.5 py-1 rounded-full bg-white/[0.06] text-white/50 border border-white/[0.08] backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* title */}
          <h3 className="text-[1.6rem] font-black leading-[0.95] text-white mb-1 tracking-tight">
            {step.title}
          </h3>
          <p className="text-[0.85rem] font-semibold text-white/40 mb-3">
            {step.subtitle}
          </p>

          {/* description */}
          <p className="text-[0.8rem] text-white/50 leading-relaxed mb-5 max-w-sm">
            {step.description}
          </p>

          {/* bottom detail line */}
          <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
            <span className="text-[0.62rem] font-mono text-white/30 tracking-wide">
              {step.detail}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function HowItWorksSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const ribbonY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const ribbonRotate = useTransform(scrollYProgress, [0, 1], [-5, 5]);

  return (
    <section
      ref={containerRef}
      className="relative bg-[#0f1117] py-28 md:py-36 px-6 md:px-16 overflow-hidden"
    >
      {/* parallax ribbon image — same as hero for visual continuity */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{ y: ribbonY, rotate: ribbonRotate }}
      >
        <Image
          src="/hero-ribbon.png"
          alt=""
          fill
          className="object-cover object-center scale-150"
          sizes="100vw"
        />
      </motion.div>

      {/* decorative glass orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-[10%] w-[300px] h-[300px] rounded-full bg-indigo-500/[0.05] blur-3xl" />
        <div className="absolute bottom-20 left-[5%] w-[250px] h-[250px] rounded-full bg-cyan-500/[0.04] blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-white/[0.04]" />
      </div>

      {/* watermark */}
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none"
      >
        <span className="text-[clamp(5rem,20vw,16rem)] font-black text-white/[0.02] tracking-widest uppercase leading-none whitespace-nowrap">
          PROCESS
        </span>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
              <span className="text-[0.65rem] font-medium tracking-widest uppercase text-white/40">
                How it works
              </span>
            </div>
            <h2 className="text-[clamp(2.4rem,6vw,5rem)] font-black text-white leading-[0.88] tracking-tight">
              Four steps.
              <br />
              <span className="text-white/30">Zero friction.</span>
            </h2>
          </motion.div>

          <motion.p
            className="max-w-xs text-[0.85rem] text-white/40 leading-relaxed md:pb-2"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            No integrations, no setup fee. Upload a CSV and get ranked trial
            matches in under 30 seconds.
          </motion.p>
        </div>

        {/* step cards — staggered 2x2 grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {steps.map((step, i) => (
            <div
              key={step.number}
              style={{ marginTop: i % 2 === 1 ? "3rem" : "0" }}
            >
              <StepCard step={step} index={i} />
            </div>
          ))}
        </div>

        {/* connecting flow indicator */}
        <motion.div
          className="flex items-center justify-center mt-16 gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <div className="w-12 h-px bg-white/10" />
          <span className="text-[0.6rem] text-white/30 tracking-widest uppercase font-medium">
            upload → discover → score → review
          </span>
          <div className="w-12 h-px bg-white/10" />
        </motion.div>
      </div>
    </section>
  );
}
