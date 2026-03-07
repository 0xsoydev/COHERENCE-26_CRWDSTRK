"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, type Variants } from "framer-motion";
import {
  Users,
  FlaskConical,
  GitMerge,
  TrendingUp,
  ChevronRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { cn, getStatusColor, formatScore } from "@/lib/utils";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

export default function DashboardPage() {
  const patientCount = useQuery(api.patients.count);
  const trialCount = useQuery(api.trials.count);
  const matchStats = useQuery(api.matching.getOverallStats);
  const recentPatients = useQuery(api.patients.listAll);
  const seedData = useAction(api.seed.seedMockData);
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const result = await seedData({ parseCriteria: true });
      toast.success(
        `Seeded ${result.patientsCreated} patients & ${result.trialsCreated} trials`
      );
    } catch (e) {
      toast.error("Seeding failed: " + String(e));
    } finally {
      setSeeding(false);
    }
  };

  const stats = [
    {
      label: "Total Patients",
      value: patientCount ?? "—",
      icon: Users,
      color: "text-sky-600",
      bg: "bg-sky-500/10",
      glow: "group-hover:shadow-sky-500/10",
      href: "/patients",
    },
    {
      label: "Clinical Trials",
      value: trialCount ?? "—",
      icon: FlaskConical,
      color: "text-violet-600",
      bg: "bg-violet-500/10",
      glow: "group-hover:shadow-violet-500/10",
      href: "/trials",
    },
    {
      label: "Total Matches",
      value: matchStats?.totalMatches ?? "—",
      icon: GitMerge,
      color: "text-teal-600",
      bg: "bg-teal-500/10",
      glow: "group-hover:shadow-teal-500/10",
      href: "/match",
    },
    {
      label: "Eligible Matches",
      value: matchStats?.eligible ?? "—",
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-500/10",
      glow: "group-hover:shadow-emerald-500/10",
      href: "/match",
    },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
            Clinical Intelligence Hub
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            AI-powered patient-to-trial matching. Transparent, fast, ethical.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-500" />
            )}
            {seeding ? "Seeding…" : "Load Demo Data"}
          </button>
          <Link
            href="/match"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <GitMerge className="h-4 w-4" />
            Run Matching
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={fadeUp}
            initial="hidden"
            animate="show"
          >
            <Link href={stat.href}>
              <div
                className={cn(
                  "group relative rounded-xl border border-border bg-card p-5 shadow-sm",
                  "hover:border-primary/20 hover:shadow-md transition-all duration-200 cursor-pointer",
                  stat.glow
                )}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-lg",
                      stat.bg
                    )}
                  >
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-muted-foreground/50 transition-colors" />
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold font-display text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions + Recent Patients */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="font-display font-semibold text-sm text-foreground mb-4">
            Quick Actions
          </h2>
          <div className="space-y-1">
            {[
              {
                label: "Upload Patient Records",
                desc: "CSV or JSON",
                href: "/patients",
                icon: Users,
                color: "text-sky-600",
                bg: "bg-sky-500/10 group-hover:bg-sky-500/15",
              },
              {
                label: "Browse Clinical Trials",
                desc: "Search & filter trials",
                href: "/trials",
                icon: FlaskConical,
                color: "text-violet-600",
                bg: "bg-violet-500/10 group-hover:bg-violet-500/15",
              },
              {
                label: "Run Match Analysis",
                desc: "Find eligible trials",
                href: "/match",
                icon: GitMerge,
                color: "text-teal-600",
                bg: "bg-teal-500/10 group-hover:bg-teal-500/15",
              },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                  <div className="flex items-center gap-3 rounded-lg p-3 hover:bg-secondary transition-colors group cursor-pointer">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                      action.bg
                    )}
                  >
                    <action.icon className={cn("h-4 w-4", action.color)} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {action.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{action.desc}</p>
                  </div>
                  <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-muted-foreground/50 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Recent Patients */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-foreground">
              Recent Patients
            </h2>
            <Link href="/patients" className="text-xs text-primary hover:text-primary/80 transition-colors">
              View all
            </Link>
          </div>
          {!recentPatients ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : recentPatients.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <Users className="h-8 w-8 text-muted-foreground/20 mb-2" />
              <p className="text-sm text-muted-foreground">No patients yet</p>
              <p className="text-xs text-muted-foreground/50 mt-1">
                Load demo data or upload patient records
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {recentPatients.slice(0, 5).map((patient) => (
                <Link key={patient._id} href={`/match?patient=${patient._id}`}>
                    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-secondary transition-colors group cursor-pointer">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary text-xs font-bold font-display">
                      {patient.patientCode.slice(-3)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {patient.patientCode}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {patient.demographics.age}y {patient.demographics.sex} ·{" "}
                        {patient.conditions
                          .slice(0, 2)
                          .map((c) => c.name)
                          .join(", ")}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground/40 shrink-0">
                      {patient.location.city}, {patient.location.state}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-muted-foreground/50 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Match Status Overview */}
      {matchStats && matchStats.totalMatches > 0 && (
        <motion.div
          custom={6}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="font-display font-semibold text-sm text-foreground mb-4">
            Match Overview
          </h2>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">
                  Eligible ({matchStats.eligible})
                </span>
                <span className="text-xs font-medium text-emerald-600">
                  {Math.round((matchStats.eligible / matchStats.totalMatches) * 100)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(matchStats.eligible / matchStats.totalMatches) * 100}%`,
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">
                  Potential ({matchStats.potential})
                </span>
                <span className="text-xs font-medium text-amber-600">
                  {Math.round((matchStats.potential / matchStats.totalMatches) * 100)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(matchStats.potential / matchStats.totalMatches) * 100}%`,
                  }}
                  transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                  className="h-full bg-amber-400 rounded-full"
                />
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-2xl font-bold font-display text-foreground">
                {matchStats.totalMatches}
              </p>
              <p className="text-xs text-muted-foreground">Total matches run</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
