"use client";

import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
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
    <div className="relative min-h-[100dvh] bg-[#DFE2E9]">

      {/* ── WHITE BORDER OVERLAY — absolute inside hero only ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 md:inset-5 z-40 rounded-[1rem] md:rounded-2xl border-[4px] md:border-[6px] border-white"
      />

      {/* ── Navbar lives here so it's scoped to the hero ── */}
      <Navbar />

      <section className="relative min-h-[100dvh] overflow-hidden bg-[#DFE2E9] flex flex-col">

      {/* ── ribbon image — full-bleed behind hero ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src="/hero-ribbon.png"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>

      {/* ── giant headline ── */}
      <div className="relative mt-40 md:mt-48 px-10 md:px-16 max-w-[750px] z-10">
        <h1 className="font-bold leading-[0.92] tracking-wide text-slate-900 text-[clamp(3rem,8vw,6.5rem)]" style={{ fontFamily: "var(--font-nunito-sans), sans-serif" }}>
          <span className="whitespace-nowrap">Ai-Powered</span>
          <br />
          <span className="inline-flex items-center gap-4 whitespace-nowrap">
            {/* avatar stack inline */}
            <span className="inline-flex items-center -space-x-3 align-middle flex-shrink-0">
              {["bg-rose-300", "bg-sky-300", "bg-amber-300"].map((c, i) => (
                <span
                  key={i}
                  className={`w-12 h-12 rounded-full border-2 border-white ${c} flex items-center justify-center text-white text-xs font-bold`}
                >
                  {["SJ", "RK", "AM"][i]}
                </span>
              ))}
            </span>
            <span className="italic font-thin" style={{ fontFamily: "var(--font-instrument-serif), serif" }}>Clinical</span> Trials
          </span>
          <br />
          Redefining
          <br />
          <span className="inline-flex items-center gap-4">
            <span className="italic font-thin" style={{ fontFamily: "var(--font-instrument-serif), serif" }}>Healthcare</span>
            {/* circular spinning badge */}
            <span className="hidden md:inline-flex relative w-28 h-28 flex-shrink-0 rounded-full border border-slate-300 bg-white/60 backdrop-blur-sm items-center justify-center shadow-sm align-middle">
              <svg viewBox="0 0 96 96" className="w-24 h-24 animate-spin-slow">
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
              <span className="absolute inset-0 flex items-center justify-center">
                <Heart className="w-7 h-7 text-primary" />
              </span>
            </span>
          </span>
        </h1>
      </div>

      {/* ── subline bottom-left of headline ── */}
      <p className="relative mt-6 ml-10 md:ml-16 max-w-[220px] text-xs text-slate-600 leading-relaxed">
        With AI-powered diagnostics, we aim to enhance the accuracy and
        efficiency of disease detection
      </p>


      {/* ── resource list (top right) ── */}
      <div className="hidden xl:flex absolute right-8 top-[38%] flex-col gap-1 min-w-[180px]">
        {resources.map(({ label, index }) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 group cursor-pointer"
          >
            <span className="text-[11px] text-slate-600 font-mono">
              {label} /{" "}
              <span className="text-slate-600 font-semibold">{index}</span>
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
          LUMEN LABS
        </span>
      </div>

      {/* ── Doctor card (bottom left) ── */}
      <div className="hidden lg:block absolute bottom-16 left-16 bg-white/30 backdrop-blur-xl border border-white/50 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] p-4 w-[240px]">
        {/* header */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-9 h-9 rounded-full bg-amber-200 flex items-center justify-center text-amber-700 text-xs font-bold flex-shrink-0">
            SJ
          </div>
          <div>
            <p className="text-[12px] font-semibold text-slate-900 leading-tight">
              {doctorCard.name}
            </p>
            <p className="text-[10px] text-slate-600">{doctorCard.role}</p>
          </div>
          <Search className="w-4 h-4 text-slate-300 ml-auto flex-shrink-0" />
        </div>
        {/* tabs */}
        <div className="grid grid-cols-2 gap-2">
          {doctorCard.tabs.map(({ label, icon: Icon, body }) => (
            <div
              key={label}
              className="bg-white/90 rounded-xl p-2.5 border border-white/80"
            >
              <div className="flex items-center gap-1 mb-1">
                <Icon className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-semibold text-slate-700">
                  {label}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 leading-snug">{body}</p>
            </div>
          ))}
        </div>
        {/* red dot indicator */}
        <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />
      </div>


      {/* ── Discover more arrow (bottom-center) ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
        <span className="text-[10px] text-slate-600 font-medium tracking-wide">
          Discover more
        </span>
        <div className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center animate-bounce">
          <svg
            className="w-3 h-3 text-slate-600"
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
      <div className="hidden lg:flex absolute bottom-12 right-14 flex-col gap-2 w-[260px]">
        <div className="bg-white/30 backdrop-blur-xl border border-white/50 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] p-3 flex flex-col gap-2">
        {features.map(({ icon: Icon, title, desc, tags }) => (
          <div
            key={title}
            className="bg-white/50 backdrop-blur-md border border-white/60 rounded-2xl shadow-sm p-3.5"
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
            <p className="text-[10px] text-slate-600 leading-snug mb-2">{desc}</p>
            <div className="flex flex-wrap gap-1">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[9px] text-slate-600 font-medium"
                >
                  <MapPin className="w-2.5 h-2.5" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
        </div>
      </div>

      </section>
    </div>
  );
}

