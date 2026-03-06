"use client";

import Image from "next/image";
import {
  Search,
  Microscope,
  FlaskConical,
  Heart,
  Zap,
  Target,
  Minus,
  MapPin,
  ChevronRight,
} from "lucide-react";

/* ── floating resource list (top-right) ── */
const resources = [
  { label: "Resources", index: "01" },
  { label: "Community", index: "02" },
  { label: "Articles", index: "03" },
];

/* ── bottom-right feature cards ── */
const features = [
  {
    icon: Target,
    title: "Personalized Treatment",
    desc: "AI empowers healthcare providers to deliver personalised treatment plans.",
    tags: ["Healthcare", "Effectiveness"],
  },
  {
    icon: Zap,
    title: "Predictive Analytics",
    desc: "AI can analyse patient data in real-time, allowing for early identification of potential health risks.",
    tags: ["Individual characteristics"],
  },
];

/* ── bottom-left doctor card ── */
const doctorCard = {
  name: "Dr. Sarah Johnson",
  role: "Chief Medical Officer",
  tabs: [
    {
      label: "Research",
      icon: Microscope,
      body: "Deeper insights into diseases and risk factors",
    },
    {
      label: "Analysis",
      icon: FlaskConical,
      body: "Analysing MRI scans, X-rays, pathology slides",
    },
  ],
};

export function HeroSection() {
  return (
    /*
     * Outer shell: full-viewport #DFE2E9 background.
     * The white border is a pure pointer-events-none overlay — it does NOT
     * constrain or resize any content beneath it.
     */
    <div className="relative min-h-screen bg-[#DFE2E9]">

      {/* ── WHITE BORDER OVERLAY — sits on top, inset 20px from every edge ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-5 z-40 rounded-2xl border-[6px] border-white"
      />

      <section className="relative min-h-screen overflow-hidden bg-[#DFE2E9] flex flex-col">

      {/* ── ribbon image — full height of hero, right-aligned ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 w-[58%] h-full"
      >
        <Image
          src="/hero-ribbon.png"
          alt=""
          fill
          priority
          className="object-cover object-left-top"
          sizes="58vw"
        />
      </div>

      {/* ── label above title ── */}
      <div className="relative mt-28 ml-10 flex items-center gap-1.5 text-[11px] text-slate-400 font-medium tracking-wide">
        <span className="w-1 h-1 rounded-full bg-primary" />
        Personalised treatment plans
        <span className="w-1 h-1 rounded-full bg-slate-300 ml-1" />
      </div>

      {/* ── giant headline ── */}
      <div className="relative mt-4 px-10 max-w-[750px]">
        <h1 className="font-black leading-[0.92] tracking-tight text-slate-900 text-[clamp(3rem,8vw,6.5rem)] uppercase">
          AI-POWERED
          <br />
          <span className="inline-flex items-center gap-4">
            {/* avatar stack inline */}
            <span className="inline-flex items-center -space-x-3 align-middle">
              {["bg-rose-300", "bg-sky-300", "bg-amber-300"].map((c, i) => (
                <span
                  key={i}
                  className={`w-12 h-12 rounded-full border-2 border-white ${c} flex items-center justify-center text-white text-xs font-bold`}
                >
                  {["SJ", "RK", "AM"][i]}
                </span>
              ))}
            </span>
            MEDICINE:
          </span>
          <br />
          REDEFINING
          <br />
          HEALTHCARE
        </h1>
      </div>

      {/* ── subline bottom-left of headline ── */}
      <p className="relative mt-4 ml-10 max-w-[220px] text-xs text-slate-500 leading-relaxed">
        With AI-powered diagnostics, we aim to enhance the accuracy and
        efficiency of disease detection
      </p>

      {/* ── circular badge (left side) ── */}
      <div className="absolute left-[-20px] top-[46%] w-24 h-24 rounded-full border border-slate-300 bg-white/60 backdrop-blur-sm flex items-center justify-center shadow-sm">
        <div className="text-center">
          <div className="relative w-full h-full">
            {/* rotating text ring */}
            <svg viewBox="0 0 96 96" className="w-20 h-20 animate-spin-slow">
              <defs>
                <path
                  id="circle-path"
                  d="M 48,48 m -30,0 a 30,30 0 1,1 60,0 a 30,30 0 1,1 -60,0"
                />
              </defs>
              <text className="fill-slate-400 text-[7px]" letterSpacing="3">
                <textPath href="#circle-path">
                  Emotional • Dynamic • Autonomous •{" "}
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
          </div>
        </div>
      </div>

      {/* ── "the future is now / unlock the potential" tag ── */}
      <div className="absolute right-[38%] top-[54%] flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-white/60 rounded-full px-3 py-1.5 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        <span className="text-[11px] text-slate-500 font-medium">
          The future is now —
        </span>
        <span className="text-[11px] text-primary font-semibold">
          unlock the potential of ai
        </span>
      </div>

      {/* ── resource list (top right) ── */}
      <div className="absolute right-8 top-[38%] flex flex-col gap-1 min-w-[180px]">
        {resources.map(({ label, index }) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 group cursor-pointer"
          >
            <span className="text-[11px] text-slate-400 font-mono">
              {label} /{" "}
              <span className="text-slate-500 font-semibold">{index}</span>
            </span>
            <div className="flex-1 h-px bg-slate-200 group-hover:bg-primary transition-colors" />
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-primary transition-colors" />
          </div>
        ))}
      </div>

      {/* ── BACKGROUND "FUTURE" watermark ── */}
      <div
        aria-hidden
        className="absolute bottom-8 left-0 right-0 text-center pointer-events-none select-none"
      >
        <span className="text-[clamp(4rem,14vw,10rem)] font-black text-slate-200/60 tracking-widest uppercase leading-none">
          FUTURE
        </span>
      </div>

      {/* ── Doctor card (bottom left) ── */}
      <div className="absolute bottom-16 left-8 bg-white/90 backdrop-blur-md border border-white/80 rounded-2xl shadow-lg p-4 w-[240px]">
        {/* header */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-9 h-9 rounded-full bg-amber-200 flex items-center justify-center text-amber-700 text-xs font-bold flex-shrink-0">
            SJ
          </div>
          <div>
            <p className="text-[12px] font-semibold text-slate-900 leading-tight">
              {doctorCard.name}
            </p>
            <p className="text-[10px] text-slate-400">{doctorCard.role}</p>
          </div>
          <Search className="w-4 h-4 text-slate-300 ml-auto flex-shrink-0" />
        </div>
        {/* tabs */}
        <div className="grid grid-cols-2 gap-2">
          {doctorCard.tabs.map(({ label, icon: Icon, body }) => (
            <div
              key={label}
              className="bg-slate-50 rounded-xl p-2.5 border border-slate-100"
            >
              <div className="flex items-center gap-1 mb-1">
                <Icon className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-semibold text-slate-700">
                  {label}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-400 leading-snug">{body}</p>
            </div>
          ))}
        </div>
        {/* red dot indicator */}
        <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />
      </div>

      {/* ── Social icons (bottom-left corner) ── */}
      <div className="absolute bottom-6 left-8 flex items-center gap-2">
        {["tw", "fb", "ig"].map((s) => (
          <button
            key={s}
            className="w-7 h-7 rounded-full border border-slate-300 bg-white/70 flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary transition-colors text-[9px] font-bold"
          >
            {s === "tw" ? "𝕏" : s === "fb" ? "f" : "◎"}
          </button>
        ))}
      </div>

      {/* ── Discover more arrow (bottom-center) ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
        <span className="text-[10px] text-slate-400 font-medium tracking-wide">
          Discover more
        </span>
        <div className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center animate-bounce">
          <svg
            className="w-3 h-3 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {/* ── Feature cards (bottom right) ── */}
      <div className="absolute bottom-12 right-6 flex flex-col gap-2 w-[260px]">
        {features.map(({ icon: Icon, title, desc, tags }) => (
          <div
            key={title}
            className="bg-white/90 backdrop-blur-md border border-white/80 rounded-2xl shadow-md p-3.5"
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                </div>
                <p className="text-[12px] font-semibold text-slate-900">
                  {title}
                </p>
              </div>
              <Minus className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 mt-0.5" />
            </div>
            <p className="text-[10px] text-slate-400 leading-snug mb-2">{desc}</p>
            <div className="flex flex-wrap gap-1">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[9px] text-slate-500 font-medium"
                >
                  <MapPin className="w-2.5 h-2.5" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── expand icon bottom-right corner ── */}
      <button className="absolute bottom-4 right-4 w-8 h-8 rounded-lg bg-slate-900/80 backdrop-blur-sm flex items-center justify-center text-white hover:bg-slate-700 transition-colors shadow-md">
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
          />
        </svg>
      </button>
      </section>
    </div>
  );
}

