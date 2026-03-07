"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  FlaskConical,
  GitMerge,
  GitCompare,
  Activity,
  ChevronRight,
  Dna,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AlertsBell } from "@/components/layout/AlertsBell";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/trials", label: "Trial Explorer", icon: FlaskConical },
  { href: "/match", label: "Matching Engine", icon: GitMerge },
  { href: "/compare", label: "Compare Trials", icon: GitCompare },
];

/* ── Shared sidebar content (used by both desktop & mobile drawer) ── */
function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6 border-b border-sidebar-border shrink-0">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/90 glow-primary">
          <Dna className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <p className="font-display text-sm font-bold text-sidebar-foreground tracking-wide">
            TrialIQ
          </p>
          <p className="text-[10px] text-sidebar-foreground/60 uppercase tracking-widest">
            Clinical Intelligence
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 p-3 pt-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={onNavigate}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150 cursor-pointer",
                  isActive
                    ? "text-sidebar-foreground font-medium"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-sidebar-accent border border-sidebar-border"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  className={cn(
                    "relative h-4 w-4 shrink-0 transition-colors",
                    isActive
                      ? "text-sidebar-primary"
                      : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground/70"
                  )}
                />
                <span className="relative">{item.label}</span>
                {isActive && (
                  <ChevronRight className="relative ml-auto h-3 w-3 text-sidebar-primary" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Status indicator */}
      <div className="p-4 border-t border-sidebar-border space-y-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 rounded-lg bg-sidebar-accent border border-sidebar-border px-3 py-2.5">
            <div className="relative shrink-0">
              <div className="h-2 w-2 rounded-full bg-emerald-400" />
              <div className="absolute inset-0 h-2 w-2 rounded-full bg-emerald-400 animate-ping opacity-60" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-sidebar-foreground/80">
                System Active
              </p>
              <p className="text-[10px] text-sidebar-foreground/60">Groq AI Connected</p>
            </div>
            <Activity className="ml-auto h-3 w-3 text-emerald-400 shrink-0" />
          </div>
          <AlertsBell />
        </div>
      </div>
    </>
  );
}

/* ── Main export ── */
export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* ── Desktop sidebar (md+) ── */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-50 w-64 flex-col glass-xl bg-sidebar border-r border-sidebar-border">
        <SidebarContent />
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center gap-3 px-4 bg-sidebar/95 backdrop-blur-xl border-b border-sidebar-border">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-sidebar-accent transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5 text-sidebar-foreground" />
        </button>
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/90 glow-primary">
          <Dna className="h-3.5 w-3.5 text-primary-foreground" />
        </div>
        <p className="font-display text-sm font-bold text-sidebar-foreground tracking-wide">
          TrialIQ
        </p>
      </div>

      {/* ── Mobile drawer overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 300 }}
              className="md:hidden fixed inset-y-0 left-0 z-[70] w-72 flex flex-col bg-sidebar border-r border-sidebar-border shadow-2xl"
            >
              {/* Close button */}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg hover:bg-sidebar-accent transition-colors"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4 text-sidebar-foreground/60" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
