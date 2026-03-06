"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  FlaskConical,
  GitMerge,
  Activity,
  ChevronRight,
  Dna,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/trials", label: "Trial Explorer", icon: FlaskConical },
  { href: "/match", label: "Matching Engine", icon: GitMerge },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6 border-b border-sidebar-border">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Dna className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <p className="font-display text-sm font-bold text-sidebar-foreground tracking-wide">
            TrialIQ
          </p>
          <p className="text-[10px] text-sidebar-foreground/50 uppercase tracking-widest">
            Clinical Intelligence
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3 pt-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary font-medium"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-sidebar-accent"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  className={cn(
                    "relative h-4 w-4 shrink-0 transition-colors",
                    isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50"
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
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent px-3 py-2">
          <div className="relative">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            <div className="absolute inset-0 h-2 w-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-sidebar-foreground/80">
              System Active
            </p>
            <p className="text-[10px] text-sidebar-foreground/40">Groq AI Connected</p>
          </div>
          <Activity className="ml-auto h-3 w-3 text-emerald-400" />
        </div>
      </div>
    </aside>
  );
}
