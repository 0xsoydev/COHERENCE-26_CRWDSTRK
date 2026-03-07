"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Github, Twitter, Linkedin } from "lucide-react";

const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Trials", href: "/trials" },
  { label: "Patients", href: "/patients" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
];

const socialLinks = [
  { icon: Github, label: "GitHub", href: "https://github.com" },
  { icon: Twitter, label: "Twitter / X", href: "https://twitter.com" },
  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
];

export function Footer() {
  return (
    <footer className="bg-[#1a1a1a] pt-0 pb-10 px-6 md:px-16 overflow-hidden">
      {/* top CTA banner */}
      <motion.div
        className="max-w-5xl mx-auto mb-16 rounded-3xl border border-white/8 bg-white/[0.03] p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div>
          <h3 className="text-[1.5rem] font-black text-white leading-snug mb-1">
            Ready to run your first match?
          </h3>
          <p className="text-white/35 text-[0.82rem]">
            No setup. No integration. Just a CSV and 30 seconds.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 bg-white text-slate-900 rounded-full px-7 py-3 text-[0.82rem] font-semibold hover:bg-slate-100 transition-colors shadow-lg flex-shrink-0"
        >
          Open Dashboard
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </motion.div>

      {/* divider */}
      <div className="max-w-5xl mx-auto mb-12">
        <div className="h-px bg-white/8" />
      </div>

      {/* footer grid */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr] gap-10 mb-14">
        {/* brand */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            {/* inline SVG logo mark */}
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="9" fill="white" fillOpacity="0.07" />
              <circle cx="16" cy="16" r="7" stroke="white" strokeWidth="2" strokeOpacity="0.6" fill="none" />
              <circle cx="16" cy="16" r="2.5" fill="white" fillOpacity="0.8" />
              <line x1="16" y1="4" x2="16" y2="10" stroke="white" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />
              <line x1="16" y1="22" x2="16" y2="28" stroke="white" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />
              <line x1="4" y1="16" x2="10" y2="16" stroke="white" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />
              <line x1="22" y1="16" x2="28" y2="16" stroke="white" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />
            </svg>
            <span className="text-white font-black text-[1rem] tracking-tight">TrialIQ</span>
          </div>
          <p className="text-white/30 text-[0.78rem] leading-relaxed max-w-[220px]">
            AI-powered clinical trial matching. Built for researchers, coordinators, and the patients they serve.
          </p>
          {/* socials */}
          <div className="flex gap-2 mt-1">
            {socialLinks.map(({ icon: Icon, label, href }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-white/30 hover:text-white hover:border-white/30 transition-all"
              >
                <Icon className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </div>

        {/* nav links */}
        <div>
          <p className="text-[0.62rem] font-semibold tracking-widest uppercase text-white/20 mb-4">
            Product
          </p>
          <div className="flex flex-col gap-3">
            {navLinks.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="text-white/40 text-[0.82rem] hover:text-white transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* tech stack note */}
        <div>
          <p className="text-[0.62rem] font-semibold tracking-widets uppercase text-white/20 mb-4 tracking-widest">
            Built with
          </p>
          <div className="flex flex-col gap-2">
            {["Next.js 15", "Groq · Llama 3.3-70B", "Convex", "ClinicalTrials.gov API", "Framer Motion", "Tailwind CSS v4"].map((item) => (
              <span key={item} className="text-white/25 text-[0.78rem]">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-white/15 text-[0.68rem]">
          © 2026 TrialIQ. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          {legalLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-white/15 text-[0.68rem] hover:text-white/40 transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
