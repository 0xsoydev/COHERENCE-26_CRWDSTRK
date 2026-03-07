"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  Upload,
  Search,
  Zap,
  CheckCircle2,
  ArrowDown,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Patient Data",
    description:
      "Import anonymized patient profiles via CSV or manual entry. The system structures demographics, diagnoses, lab values, and medication history into a queryable format.",
    accent: "#6366f1",
    detail: "Supports CSV, JSON, and manual form entry. All data is anonymized and never stored in identifiable form.",
    tags: ["CSV Import", "EHR Sync", "Anonymized"],
  },
  {
    number: "02",
    icon: Search,
    title: "Fetch Live Trials",
    description:
      "TrialIQ pulls trials in real-time from ClinicalTrials.gov via the official API. 15,000+ active trials across oncology, cardiology, neurology, and more.",
    accent: "#0ea5e9",
    detail: "Trials are indexed with parsed eligibility criteria, phase, location, and sponsor metadata.",
    tags: ["ClinicalTrials.gov", "15k+ Trials", "Live API"],
  },
  {
    number: "03",
    icon: Zap,
    title: "AI Eligibility Scoring",
    description:
      "Groq-powered Llama 3.3-70B parses free-text eligibility criteria into structured rules, then scores each patient-trial pair with full explainability.",
    accent: "#10b981",
    detail: "Each score is accompanied by a breakdown showing which criteria passed, failed, or were uncertain.",
    tags: ["Groq Llama 3.3", "Structured Rules", "Explainable AI"],
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Review Matches",
    description:
      "Browse ranked matches in the dashboard. Each card shows an animated score ring, pass/fail per criterion, nearest trial site, and a one-click enroll CTA.",
    accent: "#f59e0b",
    detail: "Sort by score, filter by distance, phase, or condition. Export results as CSV or PDF.",
    tags: ["Score Rings", "Geo Filter", "Export"],
  },
];

export function HowItWorksSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const lineHeight = useTransform(scrollYProgress, [0.1, 0.9], ["0%", "100%"]);

  return (
    <section
      ref={containerRef}
      className="bg-[#1a1a1a] py-24 px-6 md:px-16 overflow-hidden"
    >
      {/* section label */}
      <motion.div
        className="flex items-center gap-3 mb-6"
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
        <span className="text-[0.65rem] font-medium tracking-widest uppercase text-white/30">
          How it works
        </span>
      </motion.div>

      {/* heading */}
      <motion.h2
        className="text-[clamp(2.4rem,5vw,4rem)] font-black text-white leading-[0.92] tracking-tight mb-4"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        From upload
        <br />
        <span className="text-white/30">to matched trial</span>
        <br />
        in four steps.
      </motion.h2>

      <motion.p
        className="text-white/40 text-[0.85rem] max-w-xs mb-16 leading-relaxed"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        No integrations, no setup fee. Upload a CSV and get ranked trial
        matches in under 30 seconds.
      </motion.p>

      {/* steps */}
      <div className="relative max-w-5xl mx-auto">
        {/* vertical progress line */}
        <div className="absolute left-[calc(2.5rem)] top-8 bottom-8 w-px bg-white/10 hidden md:block overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 right-0 bg-white/30 origin-top"
            style={{ height: lineHeight }}
          />
        </div>

        <div className="flex flex-col gap-12">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                className="flex gap-8 items-start"
                initial={{ opacity: 0, x: -32 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.65,
                  delay: i * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {/* icon node */}
                <div className="flex-shrink-0 relative z-10">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${step.accent}20`, border: `1px solid ${step.accent}40` }}
                  >
                    <Icon className="w-4.5 h-4.5" style={{ color: step.accent }} strokeWidth={1.6} />
                  </div>
                </div>

                {/* content */}
                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className="text-[0.65rem] font-black tracking-widest"
                      style={{ color: step.accent }}
                    >
                      {step.number}
                    </span>
                    <div className="flex-1 h-px bg-white/8" />
                  </div>

                  <h3 className="text-[1.25rem] font-bold text-white mb-2 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-white/40 text-[0.82rem] leading-relaxed mb-4 max-w-lg">
                    {step.description}
                  </p>

                  {/* tags */}
                  <div className="flex flex-wrap gap-2">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[0.62rem] font-medium px-2.5 py-1 rounded-full"
                        style={{
                          background: `${step.accent}15`,
                          color: step.accent,
                          border: `1px solid ${step.accent}30`,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* detail card — only md+ */}
                <motion.div
                  className="hidden lg:flex flex-shrink-0 w-56 flex-col gap-2 p-4 rounded-2xl border border-white/8 bg-white/[0.03] self-start"
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: i * 0.1 + 0.15 }}
                >
                  <p className="text-[0.72rem] text-white/35 leading-relaxed">
                    {step.detail}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* bottom arrow */}
        <motion.div
          className="flex justify-start pl-3 mt-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <ArrowDown className="w-5 h-5 text-white/20" strokeWidth={1.5} />
        </motion.div>
      </div>
    </section>
  );
}
