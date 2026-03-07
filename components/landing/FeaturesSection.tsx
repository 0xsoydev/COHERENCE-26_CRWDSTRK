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
    title: "AI Matching\nEngine",
    subtitle: "groq llama 3.3-70b",
    stat: "≈98%",
    statLabel: "criteria accuracy",
    tags: ["Inclusion", "Exclusion", "Scoring"],
    image: "/feature-1.png",
    icon: Cpu,
    accent: "#6366f1",
    hoverLabel: "Intelligent eligibility scoring powered by state-of-the-art LLMs",
  },
  {
    id: 2,
    title: "Patient\nRegistry",
    subtitle: "anonymized & structured",
    stat: "200+",
    statLabel: "patients supported",
    tags: ["CSV Import", "EHR", "Demographics"],
    image: "/feature-2.png",
    icon: Users,
    accent: "#0ea5e9",
    hoverLabel: "Securely upload and manage anonymized patient profiles at scale",
  },
  {
    id: 3,
    title: "Trial\nExplorer",
    subtitle: "live from ct.gov",
    stat: "15k+",
    statLabel: "active trials indexed",
    tags: ["Phase Filter", "Live API"],
    image: "/feature-3.png",
    icon: FlaskConical,
    accent: "#10b981",
    hoverLabel: "Browse real-time trials and filter by phase, condition, and location",
  },
  {
    id: 4,
    title: "Criteria\nParsing",
    subtitle: "structured rules via ai",
    stat: "6",
    statLabel: "criteria categories",
    tags: ["Age", "Labs", "Diagnosis"],
    image: "/feature-1.png",
    icon: FileSearch,
    accent: "#f59e0b",
    hoverLabel: "AI breaks free-text eligibility into structured, queryable rules",
  },
  {
    id: 5,
    title: "Score\nRings",
    subtitle: "full explainability",
    stat: "0–100",
    statLabel: "eligibility score",
    tags: ["Score Ring", "AI Summary", "Pass/Fail"],
    image: "/feature-2.png",
    icon: BarChart3,
    accent: "#8b5cf6",
    hoverLabel: "Animated SVG score rings show exactly why a patient qualifies",
  },
  {
    id: 6,
    title: "Geo\nMatching",
    subtitle: "haversine distance",
    stat: "1000",
    statLabel: "km radius max",
    tags: ["Nearest Site", "Geo Filter"],
    image: "/feature-3.png",
    icon: MapPin,
    accent: "#ef4444",
    hoverLabel: "Filter trials by proximity to patient using real-world distance calc",
  },
];

/* ─── section ────────────────────────────────────────────── */
export function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement>(null);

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

  return (
    <>
      {/* ── scroll-driven sticky panel ── */}
      <div
        ref={containerRef}
        className="relative bg-[#DFE2E9]"
        style={{ minHeight: "200vh" }}
      >
        <motion.div
          className="sticky top-0 bg-white overflow-hidden flex flex-col"
          style={{
            height: "100vh",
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

          <div className="relative z-10 flex flex-col h-full px-10 pt-12 pb-6">
            {/* header */}
            <motion.div
              className="flex items-start justify-between gap-8 mb-8 flex-shrink-0"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div>
                <h2 className="text-[clamp(2.6rem,5.5vw,4.2rem)] font-black leading-[0.9] tracking-tight text-slate-900 whitespace-nowrap">
                  TrialIQ
                  <br />
                  Features
                </h2>
                <p className="text-[0.68rem] text-slate-400 mt-2 font-medium tracking-widest uppercase">
                  6 core capabilities
                </p>
              </div>

              <p className="max-w-[210px] text-[0.8rem] text-slate-400 leading-relaxed pt-1 self-center">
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

            {/* cards track */}
            <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide flex-1 min-h-0 -mx-10 px-10 pb-2">
              {cards.map((card, i) => (
                <FeatureCard key={card.id} index={i} {...card} />
              ))}
              <div className="flex-shrink-0 w-6" />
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
                hover a card · drag to explore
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
            width: 120,
            height: 72,
            borderRadius: 20,
          }}
        />

        {/* Actual dark content — padded below the shape */}
        <div className="relative z-10 pt-28 pb-20 px-10 text-center">
          <p className="text-[0.68rem] text-white/30 tracking-widest uppercase mb-4">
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
  accent,
  index,
}: (typeof cards)[0] & { index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="relative flex-shrink-0 snap-start w-[calc((100vw-80px-5*20px)/6)] min-w-[220px] max-w-[280px] rounded-2xl overflow-hidden cursor-pointer"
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
      {/* ── DEFAULT: pure white ── */}
      <div
        className="absolute inset-0 bg-white border border-slate-100 rounded-2xl flex flex-col p-6"
        style={{
          transition: "opacity 0.45s ease, transform 0.45s ease",
          opacity: hovered ? 0 : 1,
          transform: hovered ? "scale(0.96)" : "scale(1)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          pointerEvents: hovered ? "none" : "auto",
        }}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
          style={{ background: `${accent}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: accent }} strokeWidth={1.6} />
        </div>

        <h3 className="text-[1.15rem] font-bold leading-snug text-slate-900 whitespace-pre-line mb-1">
          {title}
        </h3>
        <p className="text-[0.67rem] text-slate-400 mb-5">{subtitle}</p>

        <div className="flex flex-wrap gap-1.5 mb-auto">
          {tags.map((t) => (
            <span
              key={t}
              className="text-[0.62rem] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="border-t border-slate-100 mt-5 pt-4 flex items-end justify-between">
          <div>
            <span
              className="text-[2rem] font-black leading-none tracking-tight"
              style={{ color: accent }}
            >
              {stat}
            </span>
            <p className="text-[0.62rem] text-slate-400 mt-0.5">{statLabel}</p>
          </div>
          <Link
            href="/dashboard"
            className="text-[0.68rem] underline underline-offset-2 text-slate-400 hover:text-slate-700 transition-colors pb-0.5"
          >
            Learn more
          </Link>
        </div>
      </div>

      {/* ── HOVER: full-bleed HD image, zero overlays ── */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden"
        style={{
          transition: "opacity 0.45s ease, transform 0.45s ease",
          opacity: hovered ? 1 : 0,
          transform: hovered ? "scale(1)" : "scale(1.05)",
          pointerEvents: hovered ? "auto" : "none",
        }}
      >
        {/* image — full quality, no shading */}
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
          sizes="280px"
        />

        {/* title pill — floats top-left, minimal */}
        <div className="absolute top-3.5 left-3.5 z-10">
          <span
            className="text-[0.72rem] font-semibold px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1.5"
            style={{
              background: "rgba(255,255,255,0.90)",
              color: "#0f172a",
              backdropFilter: "blur(6px)",
            }}
          >
            <Icon className="w-3 h-3" style={{ color: accent }} strokeWidth={2} />
            {title.replace("\n", " ")}
          </span>
        </div>

        {/* arrow — floats top-right */}
        <div className="absolute top-3.5 right-3.5 z-10">
          <Link
            href="/dashboard"
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.90)",
              backdropFilter: "blur(6px)",
            }}
          >
            <ArrowUpRight className="w-3.5 h-3.5" style={{ color: accent }} />
          </Link>
        </div>

        {/* stat chip — floats bottom-left */}
        <div className="absolute bottom-3.5 left-3.5 z-10">
          <span
            className="text-[0.68rem] font-bold px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1"
            style={{
              background: "rgba(255,255,255,0.90)",
              color: accent,
              backdropFilter: "blur(6px)",
            }}
          >
            {stat}
            <span className="text-slate-400 font-normal">{statLabel}</span>
          </span>
        </div>

        {/* tags chip — floats bottom-right */}
        <div className="absolute bottom-3.5 right-3.5 z-10 flex flex-col items-end gap-1">
          {tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="text-[0.6rem] font-medium px-2 py-1 rounded-lg"
              style={{
                background: "rgba(255,255,255,0.85)",
                color: "#475569",
                backdropFilter: "blur(6px)",
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
