"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const stats = [
  {
    value: 15000,
    suffix: "+",
    label: "Active Trials Indexed",
    sublabel: "Live from ClinicalTrials.gov",
    accent: "#6366f1",
  },
  {
    value: 98,
    suffix: "%",
    label: "Criteria Match Accuracy",
    sublabel: "Validated against manual review",
    accent: "#0ea5e9",
  },
  {
    value: 200,
    suffix: "+",
    label: "Patient Profiles Supported",
    sublabel: "Per session, no limits",
    accent: "#10b981",
  },
  {
    value: 30,
    suffix: "s",
    label: "Avg. Time to Results",
    sublabel: "From upload to ranked matches",
    accent: "#f59e0b",
  },
];

const logos = [
  "ClinicalTrials.gov",
  "Groq AI",
  "Llama 3.3",
  "Next.js",
  "Convex",
  "Vercel",
];

function AnimatedCounter({
  target,
  suffix,
  accent,
  started,
}: {
  target: number;
  suffix: string;
  accent: string;
  started: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const duration = 1800;
    const step = 16;
    const increment = target / (duration / step);

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, step);

    return () => clearInterval(timer);
  }, [started, target]);

  return (
    <span
      className="text-[clamp(1.6rem,3.5vw,3.2rem)] font-black leading-none tracking-tight tabular-nums whitespace-nowrap"
      style={{ color: accent }}
    >
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section className="bg-[#1a1a1a] py-20 px-6 md:px-16 overflow-hidden">
      {/* divider line */}
      <div className="max-w-5xl mx-auto mb-16">
        <div className="h-px bg-white/8 w-full" />
      </div>

      {/* section label */}
      <motion.div
        className="flex items-center gap-3 mb-6 max-w-5xl mx-auto"
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
        <span className="text-[0.65rem] font-medium tracking-widest uppercase text-white/60">
          By the numbers
        </span>
      </motion.div>

      <motion.h2
        className="text-[clamp(2rem,4vw,3.2rem)] font-black text-white leading-tight tracking-tight mb-16 max-w-5xl mx-auto"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        Built for speed.
        <span className="text-white/60"> Designed for accuracy.</span>
      </motion.h2>

      {/* stats grid */}
      <div
        ref={ref}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/8 rounded-3xl overflow-hidden max-w-5xl mx-auto mb-20"
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="bg-[#1a1a1a] p-8 flex flex-col gap-3 min-w-0 overflow-hidden"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <AnimatedCounter
              target={s.value}
              suffix={s.suffix}
              accent={s.accent}
              started={isInView}
            />
            <div>
              <p className="text-white text-[0.82rem] font-semibold leading-snug">
                {s.label}
              </p>
              <p className="text-white/60 text-[0.72rem] mt-0.5">{s.sublabel}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* powered by logos */}
      <div className="max-w-5xl mx-auto">
        <motion.p
          className="text-center text-[0.62rem] text-white/50 tracking-widest uppercase mb-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Powered by
        </motion.p>
        <div className="flex flex-wrap items-center justify-center gap-6">
          {logos.map((logo, i) => (
            <motion.span
              key={logo}
              className="text-[0.78rem] font-semibold text-white/50 tracking-wide"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              {logo}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
