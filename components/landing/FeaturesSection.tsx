"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  MoveRight,
  Cpu,
  Users,
  FlaskConical,
  FileSearch,
  BarChart3,
  MapPin,
} from "lucide-react";

/* ─── 6 cards ────────────────────────────────────────────── */
const cards = [
  {
    id: 1,
    title: "AI Matching Engine",
    subtitle: "groq llama 3.3-70b",
    stat: "≈98%",
    statLabel: "criteria accuracy",
    tags: ["Inclusion", "Exclusion", "Scoring"],
    image: "/feature-1.png",
    icon: Cpu,
    hoverDescription:
      "Powered by Groq's Llama 3.3-70B, the matching engine parses free-text eligibility criteria and scores every patient-trial pair with near-human accuracy — delivering ranked results in under 30 seconds.",
  },
  {
    id: 2,
    title: "Patient Registry",
    subtitle: "anonymized & structured",
    stat: "200+",
    statLabel: "patients supported",
    tags: ["CSV Import", "EHR", "Demographics"],
    image: "/feature-2.png",
    icon: Users,
    hoverDescription:
      "Upload anonymized patient cohorts via CSV or manual entry. The registry structures demographics, diagnoses, lab values, and medications into a queryable format — ready for instant matching.",
  },
  {
    id: 3,
    title: "Trial Explorer",
    subtitle: "live from ct.gov",
    stat: "15k+",
    statLabel: "active trials indexed",
    tags: ["Phase Filter", "Live API"],
    image: "/feature-3.png",
    icon: FlaskConical,
    hoverDescription:
      "Browse thousands of active trials pulled in real-time from ClinicalTrials.gov. Filter by phase, therapeutic area, sponsor, and geographic proximity to find the most relevant studies.",
  },
  {
    id: 4,
    title: "Criteria Parsing",
    subtitle: "structured rules via ai",
    stat: "6",
    statLabel: "criteria categories",
    tags: ["Age", "Labs", "Diagnosis"],
    image: "/feature-1.png",
    icon: FileSearch,
    hoverDescription:
      "The AI decomposes complex free-text eligibility into six structured categories — age, biomarkers, diagnosis codes, labs, medications, and prior therapy — making every rule queryable and auditable.",
  },
  {
    id: 5,
    title: "Score Rings",
    subtitle: "full explainability",
    stat: "0–100",
    statLabel: "eligibility score",
    tags: ["Score Ring", "AI Summary", "Pass/Fail"],
    image: "/feature-2.png",
    icon: BarChart3,
    hoverDescription:
      "Each match is visualized as an animated score ring (0–100) with a full per-criterion breakdown — pass, fail, or uncertain — so clinicians can see exactly why a patient qualifies or doesn't.",
  },
  {
    id: 6,
    title: "Geo Matching",
    subtitle: "haversine distance",
    stat: "1000",
    statLabel: "km radius max",
    tags: ["Nearest Site", "Geo Filter"],
    image: "/feature-3.png",
    icon: MapPin,
    hoverDescription:
      "Uses haversine distance calculations to rank trial sites by real-world proximity to the patient. Set a maximum radius up to 1,000 km and surface only the most accessible study locations.",
  },
];

/* ─── section ────────────────────────────────────────────── */
export function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  /* panel entrance animation (first 100vh of scroll) */
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "start start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 20,
    restDelta: 0.001,
  });

  const panelInset  = useTransform(smoothProgress, [0, 1], [24, 0]);
  const panelRadius = useTransform(smoothProgress, [0, 0.85], [28, 0]);
  const panelScale  = useTransform(smoothProgress, [0, 1], [0.96, 1]);

  /* horizontal card scroll driven by vertical scroll (remaining scroll room) */
  const { scrollYProgress: cardsProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothCards = useSpring(cardsProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  const cardX = useTransform(smoothCards, [0, 1], ["0%", "-35%"]);

  return (
    <>
      {/* ── scroll-driven sticky panel — tall container for both animations ── */}
      <div
        ref={containerRef}
        className="relative bg-[#DFE2E9]"
        style={{ minHeight: "400vh" }}
      >
        <motion.div
          className="sticky top-0 bg-white overflow-hidden flex flex-col"
          style={{
            height: "100dvh",
            margin: panelInset,
            borderRadius: panelRadius,
            scale: panelScale,
          }}
        >
          {/* decorative circles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-50/60" />
            <div className="absolute bottom-0 -left-32 w-[360px] h-[360px] rounded-full bg-slate-50/80" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full border border-slate-100/40" />
          </div>

          <div className="relative z-10 flex flex-col h-full px-6 md:px-10 pt-8 md:pt-12 pb-6">
            {/* header */}
            <motion.div
              className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8 mb-8 flex-shrink-0"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div>
                <h2 className="text-[clamp(2rem,5.5vw,4.2rem)] font-black leading-[0.9] tracking-tight text-slate-900 whitespace-nowrap">
                  Lumen
                  <br />
                  Features
                </h2>
                <p className="text-[0.68rem] text-slate-600 mt-2 font-medium tracking-widest uppercase">
                  6 core capabilities
                </p>
              </div>

              <p className="max-w-full md:max-w-[210px] text-[0.85rem] md:text-[0.8rem] text-slate-600 leading-relaxed pt-1 md:self-center">
                A complete AI-powered suite for clinical trial eligibility — from
                patient intake to deep match analytics.
              </p>

              <Link
                href="/dashboard"
                className="flex items-center gap-2 self-start mt-1 border border-slate-200 rounded-full px-5 py-2.5 text-[0.8rem] font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap flex-shrink-0"
              >
                Get Started
                <MoveRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            {/* cards track — scroll-driven horizontal movement */}
            <div className="flex-1 min-h-0 overflow-hidden -mx-6 md:-mx-10">
              <motion.div
                ref={trackRef}
                className="flex gap-5 h-full px-6 md:px-10 pb-2"
                style={{ x: cardX }}
              >
                {cards.map((card, i) => (
                  <FeatureCard key={card.id} index={i} {...card} />
                ))}
              </motion.div>
            </div>

            {/* bottom hint */}
            <motion.div
              className="flex-shrink-0 flex items-center justify-center pt-3 gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <div className="w-10 h-px bg-slate-200" />
              <span className="text-[0.6rem] text-slate-300 tracking-widest uppercase">
                scroll to explore features
              </span>
              <div className="w-10 h-px bg-slate-200" />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/*
        ── CORNER TRANSITION ──────────────────────────────────
        Dark section below. The white panel above "sits on top"
        of it via the inverted-corner cutout shape.

        How it works:
        • Dark bg (#1a1a1a) is the actual background.
        • A white div positioned at the very top of this dark
          section has a border-radius on its bottom corners,
          creating the "white card with rounded bottom" look.
        • The dark background shows in the concave corners,
          giving the illusion of the reference image shape.
      */}
      <div className="relative bg-[#1a1a1a]">

        {/* White cap with rounded bottom corners — the cutout shape */}
        <div
          className="absolute top-0 left-0 right-0 bg-white pointer-events-none"
          style={{
            height: 80,
            borderBottomLeftRadius: 40,
            borderBottomRightRadius: 40,
          }}
        />

        {/* Inner rounded white box — the small inset card visible in the reference */}
        <div
          className="absolute pointer-events-none bg-white"
          style={{
            top: 28,
            left: "50%",
            transform: "translateX(-50%)",
            width: "120px",
            height: 72,
            borderRadius: 20,
          }}
        />

        {/* Actual dark content — padded below the shape */}
        <div className="relative z-10 pt-48 pb-20 px-10 text-center">
          <p className="text-[0.68rem] text-white/60 tracking-widest uppercase mb-4">
            ready to match
          </p>
          <h3 className="text-[clamp(2rem,4vw,3.2rem)] font-black text-white leading-tight mb-6">
            Start matching patients
            <br />
            to trials in minutes
          </h3>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-white text-slate-900 rounded-full px-7 py-3.5 text-[0.85rem] font-semibold hover:bg-slate-100 transition-colors shadow-lg"
          >
            Open Dashboard
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}

/* ─── single unified card ────────────────────────────────── */
function FeatureCard({
  title,
  subtitle,
  stat,
  statLabel,
  tags,
  image,
  icon: Icon,
  hoverDescription,
  index,
}: (typeof cards)[0] & { index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="relative flex-shrink-0 snap-start w-[340px] h-full rounded-2xl overflow-hidden cursor-pointer"
      style={{ minHeight: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* ── DEFAULT: black & white ── */}
      <div
        className="absolute inset-0 bg-white border border-slate-200 rounded-2xl flex flex-col p-5"
        style={{
          transition: "opacity 0.4s ease, transform 0.4s ease",
          opacity: hovered ? 0 : 1,
          transform: hovered ? "scale(0.97)" : "scale(1)",
          pointerEvents: hovered ? "none" : "auto",
        }}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-slate-900" strokeWidth={1.6} />
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-300" />
        </div>

        <h3 className="text-[1rem] font-bold leading-snug text-slate-900 mb-1">
          {title}
        </h3>
        <p className="text-[0.67rem] text-slate-500 mb-4">{subtitle}</p>

        <div className="flex flex-wrap gap-1.5 mb-auto">
          {tags.map((t) => (
            <span
              key={t}
              className="text-[0.6rem] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="border-t border-slate-100 mt-4 pt-3 flex items-end justify-between">
          <div>
            <span className="text-[1.6rem] font-black leading-none tracking-tight text-slate-900">
              {stat}
            </span>
            <p className="text-[0.6rem] text-slate-500 mt-0.5">{statLabel}</p>
          </div>
          <span className="text-[0.65rem] text-slate-400 font-medium">
            Hover to explore
          </span>
        </div>
      </div>

      {/* ── HOVER: image + dark translucent overlay + descriptive text ── */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden"
        style={{
          transition: "opacity 0.4s ease, transform 0.4s ease",
          opacity: hovered ? 1 : 0,
          transform: hovered ? "scale(1)" : "scale(1.03)",
          pointerEvents: hovered ? "auto" : "none",
        }}
      >
        <Image
          src={image}
          alt={title}
          fill
          quality={100}
          className="object-cover"
          style={{
            transition: "transform 0.6s ease",
            transform: hovered ? "scale(1.04)" : "scale(1.10)",
          }}
          sizes="400px"
        />

        {/* dark translucent overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

        {/* content on top of overlay */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-5">
          <div className="flex items-start justify-between">
            <span className="inline-flex items-center gap-2 text-[0.72rem] font-semibold text-white bg-white/15 backdrop-blur-sm rounded-xl px-3 py-1.5">
              <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
              {title}
            </span>
            <Link
              href="/dashboard"
              className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-sm inline-flex items-center justify-center"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>

          <div>
            <p className="text-[0.78rem] text-white/90 leading-relaxed mb-4">
              {hoverDescription}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-[1.4rem] font-black text-white tracking-tight">
                {stat}
                <span className="text-[0.6rem] font-normal text-white/60 ml-1.5">
                  {statLabel}
                </span>
              </span>
              <div className="flex gap-1.5">
                {tags.slice(0, 2).map((t) => (
                  <span
                    key={t}
                    className="text-[0.58rem] font-medium px-2 py-1 rounded-full bg-white/15 text-white/80 backdrop-blur-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
