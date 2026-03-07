"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    quote:
      "TrialIQ cut our trial-matching workflow from two weeks to under an hour. The AI scoring is shockingly accurate — it correctly flagged exclusion criteria our team had missed.",
    author: "Dr. Sarah Chen",
    role: "Principal Investigator",
    org: "Stanford Medical Center",
    avatar: "SC",
    accent: "#6366f1",
  },
  {
    quote:
      "We were spending 3-4 hours per patient manually reviewing eligibility criteria. Now it's a 30-second process with a clear explainability breakdown. Remarkable.",
    author: "James Okafor",
    role: "Clinical Research Coordinator",
    org: "Memorial Sloan Kettering",
    avatar: "JO",
    accent: "#0ea5e9",
  },
  {
    quote:
      "The geo-matching feature alone saved us from enrolling a patient who lived 800km from the nearest site. Details like that make a real difference.",
    author: "Dr. Maria Vasquez",
    role: "Oncology Researcher",
    org: "MD Anderson Cancer Center",
    avatar: "MV",
    accent: "#10b981",
  },
  {
    quote:
      "I imported a CSV of 200 patients and had ranked trial matches in under a minute. The score rings make it incredibly easy to explain eligibility to patients themselves.",
    author: "Thomas Birk",
    role: "Clinical Data Manager",
    org: "Mayo Clinic",
    avatar: "TB",
    accent: "#f59e0b",
  },
];

export function TestimonialsSection() {
  const [active, setActive] = useState(0);
  const t = testimonials[active];

  const prev = () => setActive((a) => (a - 1 + testimonials.length) % testimonials.length);
  const next = () => setActive((a) => (a + 1) % testimonials.length);

  return (
    <section className="bg-[#1a1a1a] py-24 px-6 md:px-16 overflow-hidden">
      {/* divider */}
      <div className="max-w-5xl mx-auto mb-16">
        <div className="h-px bg-white/8 w-full" />
      </div>

      {/* label */}
      <motion.div
        className="flex items-center gap-3 mb-6 max-w-5xl mx-auto"
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
        <span className="text-[0.65rem] font-medium tracking-widest uppercase text-white/30">
          Testimonials
        </span>
      </motion.div>

      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-12 items-start">
        {/* left — heading + nav */}
        <div>
          <motion.h2
            className="text-[clamp(2rem,4vw,3.2rem)] font-black text-white leading-tight tracking-tight mb-8"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            What
            <br />
            researchers
            <br />
            <span className="text-white/25">are saying.</span>
          </motion.h2>

          {/* navigation dots */}
          <div className="flex items-center gap-4">
            <button
              onClick={prev}
              className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-1.5">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className="h-1 rounded-full transition-all duration-300"
                  style={{
                    width: i === active ? 24 : 6,
                    background: i === active ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.15)",
                  }}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* index */}
          <p className="text-white/15 text-[0.72rem] mt-4 tabular-nums">
            {String(active + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
          </p>
        </div>

        {/* right — testimonial card */}
        <motion.div
          key={active}
          className="rounded-2xl border border-white/8 bg-white/[0.03] p-8 flex flex-col gap-6"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* quote icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${t.accent}20` }}
          >
            <Quote className="w-4 h-4" style={{ color: t.accent }} />
          </div>

          {/* quote text */}
          <blockquote className="text-white/70 text-[0.9rem] leading-relaxed font-medium">
            &ldquo;{t.quote}&rdquo;
          </blockquote>

          {/* author */}
          <div className="flex items-center gap-4 pt-2 border-t border-white/8">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-[0.72rem] font-black flex-shrink-0"
              style={{ background: `${t.accent}25`, color: t.accent }}
            >
              {t.avatar}
            </div>
            <div>
              <p className="text-white text-[0.82rem] font-semibold">{t.author}</p>
              <p className="text-white/35 text-[0.72rem]">
                {t.role} · {t.org}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
