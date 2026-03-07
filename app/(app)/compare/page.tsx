"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";
import { useState, Suspense } from "react";
import {
  GitCompare,
  Users,
  CheckCircle2,
  XCircle,
  MapPin,
  Building2,
  Calendar,
  FlaskConical,
  Pill,
  Activity,
  Stethoscope,
  Target,
  ArrowLeft,
  ExternalLink,
  AlertCircle,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn, getStatusColor, getScoreColor } from "@/lib/utils";

// ─── Score Ring ───────────────────────────────────────────────────────────────

function ScoreRing({ score, size = 96 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="6"
          fill="none"
          className="text-border"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold font-display" style={{ color }}>
          {Math.round(score)}
        </span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

// ─── Category Icon ─────────────────────────────────────────────────────────────

function CategoryIcon({ category }: { category: string }) {
  const cat = category?.toUpperCase();
  if (cat === "AGE") return <Users className="h-3 w-3" />;
  if (cat === "LAB") return <FlaskConical className="h-3 w-3" />;
  if (cat === "MEDICATION" || cat === "DRUG") return <Pill className="h-3 w-3" />;
  if (cat === "DIAGNOSIS" || cat === "CONDITION" || cat === "DISEASE")
    return <Stethoscope className="h-3 w-3" />;
  if (cat === "COMORBIDITY") return <Activity className="h-3 w-3" />;
  return <Target className="h-3 w-3" />;
}

// ─── Category breakdown per match ────────────────────────────────────────────

function getCategoryStats(matchedCriteria: any[]) {
  const cats: Record<string, { total: number; passed: number }> = {};
  for (const c of matchedCriteria ?? []) {
    const key = c.category?.toUpperCase() || "OTHER";
    if (!cats[key]) cats[key] = { total: 0, passed: 0 };
    cats[key].total++;
    if (c.passed) cats[key].passed++;
  }
  return Object.entries(cats).sort((a, b) => b[1].total - a[1].total);
}

// ─── Trial column ─────────────────────────────────────────────────────────────

function TrialColumn({
  match,
  colIndex,
  columnCount,
}: {
  match: any;
  colIndex: number;
  columnCount: number;
}) {
  const trial = match.trial;
  const score = Math.round(match.overallScore);
  const categoryStats = getCategoryStats(match.matchedCriteria ?? []);
  const passedCriteria = (match.matchedCriteria ?? []).filter((c: any) => c.passed);
  const failedCriteria = (match.matchedCriteria ?? []).filter((c: any) => !c.passed);

  const statusColors: Record<string, { border: string; header: string }> = {
    ELIGIBLE: {
      border: "border-emerald-200",
      header: "bg-emerald-50/80 border-b border-emerald-200",
    },
    POTENTIAL: {
      border: "border-amber-200",
      header: "bg-amber-50/80 border-b border-amber-200",
    },
    INELIGIBLE: {
      border: "border-border",
      header: "bg-secondary/60 border-b border-border",
    },
  };
  const colors = statusColors[match.status] ?? statusColors.INELIGIBLE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: colIndex * 0.1 }}
      className={cn("rounded-xl border overflow-hidden flex flex-col", colors.border)}
    >
      {/* Column header */}
      <div className={cn("p-5", colors.header)}>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className={cn(
              "rounded-full text-[10px] font-bold px-2.5 py-0.5 border",
              getStatusColor(match.status)
            )}
          >
            {match.status}
          </span>
          {trial?.phase && (
            <span className="text-[10px] text-muted-foreground bg-background/70 px-2 py-0.5 rounded-full border border-border">
              {trial.phase}
            </span>
          )}
        </div>

        <div className="flex flex-col items-center gap-3">
          <ScoreRing score={score} />
          <div className="text-center">
            <p className="font-display font-bold text-sm text-foreground leading-snug line-clamp-2">
              {trial?.title ?? "Unknown Trial"}
            </p>
            {trial?.sponsor && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                <Building2 className="h-3 w-3 shrink-0" />
                {trial.sponsor}
              </p>
            )}
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="text-center rounded-lg bg-background/70 border border-border py-2">
            <p className="text-sm font-bold text-foreground font-display">
              {match.metRequired}
            </p>
            <p className="text-[10px] text-muted-foreground">Met</p>
          </div>
          <div className="text-center rounded-lg bg-background/70 border border-border py-2">
            <p className="text-sm font-bold text-foreground font-display">
              {match.totalCriteria}
            </p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
          <div className="text-center rounded-lg bg-background/70 border border-border py-2">
            <p className="text-sm font-bold text-foreground font-display">
              {match.distance ? `${match.distance}` : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {match.distance ? "km" : "dist."}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-4 space-y-5 bg-card">
        {/* AI Explanation */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            AI Summary
          </p>
          <p className="text-xs text-foreground leading-relaxed">
            {match.explanation}
          </p>
        </div>

        {/* Category breakdown bars */}
        {categoryStats.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              By Category
            </p>
            <div className="space-y-2">
              {categoryStats.map(([cat, { total, passed }]) => {
                const pct = total > 0 ? (passed / total) * 100 : 0;
                const barColor =
                  pct >= 75
                    ? "bg-emerald-500"
                    : pct >= 40
                    ? "bg-amber-500"
                    : "bg-red-500";
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
                        <CategoryIcon category={cat} />
                        {cat}
                      </span>
                      <span className="text-[10px] font-medium text-foreground">
                        {passed}/{total}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className={cn("h-full rounded-full", barColor)}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: colIndex * 0.1 + 0.4 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Nearest site */}
        {(match.nearestSite || match.distance) && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              Nearest Site
            </p>
            <div className="rounded-lg border border-border bg-secondary/40 p-2.5 flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-foreground">
                  {match.nearestSite ?? "—"}
                </p>
                {match.distance && (
                  <p className="text-[10px] text-muted-foreground">
                    {match.distance} km away
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Passed criteria */}
        {passedCriteria.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-600 mb-2">
              Met Criteria ({passedCriteria.length})
            </p>
            <div className="space-y-1.5">
              {passedCriteria.slice(0, 5).map((c: any, i: number) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-px" />
                  <p className="text-xs text-muted-foreground leading-snug">{c.reason}</p>
                </div>
              ))}
              {passedCriteria.length > 5 && (
                <p className="text-[10px] text-muted-foreground pl-5">
                  +{passedCriteria.length - 5} more
                </p>
              )}
            </div>
          </div>
        )}

        {/* Failed criteria */}
        {failedCriteria.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-red-600 mb-2">
              Failed Criteria ({failedCriteria.length})
            </p>
            <div className="space-y-1.5">
              {failedCriteria.slice(0, 5).map((c: any, i: number) => (
                <div key={i} className="flex items-start gap-2">
                  <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-px" />
                  <p className="text-xs text-muted-foreground leading-snug">{c.reason}</p>
                </div>
              ))}
              {failedCriteria.length > 5 && (
                <p className="text-[10px] text-muted-foreground pl-5">
                  +{failedCriteria.length - 5} more
                </p>
              )}
            </div>
          </div>
        )}

        {/* Trial info footer */}
        <div className="border-t border-border pt-3 space-y-1.5">
          {trial?.conditions && trial.conditions.length > 0 && (
            <div className="flex items-start gap-1.5">
              <Stethoscope className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                {trial.conditions.slice(0, 2).join(", ")}
                {trial.conditions.length > 2 && ` +${trial.conditions.length - 2}`}
              </p>
            </div>
          )}
          {trial?.startDate && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <p className="text-xs text-muted-foreground">
                Started {trial.startDate}
              </p>
            </div>
          )}
          {trial?.nctId && (
            <a
              href={`https://clinicaltrials.gov/study/${trial.nctId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
            >
              <ExternalLink className="h-3 w-3" />
              ClinicalTrials.gov
            </a>
          )}
          <Link
            href={`/match/${match.patientId}/${match.trialId}`}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mt-0.5"
          >
            <ChevronRight className="h-3 w-3" />
            Full report
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Selector panel ───────────────────────────────────────────────────────────

function SelectorPanel({
  patientId,
  selectedTrialIds,
  onToggleTrial,
  allMatches,
}: {
  patientId: string;
  selectedTrialIds: string[];
  onToggleTrial: (id: string) => void;
  allMatches: any[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">
        Select up to 3 trials to compare ({selectedTrialIds.length}/3)
      </p>
      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {allMatches.map((m: any) => {
          const isSelected = selectedTrialIds.includes(m.trialId);
          const disabled = !isSelected && selectedTrialIds.length >= 3;
          return (
            <button
              key={m.trialId}
              disabled={disabled}
              onClick={() => onToggleTrial(m.trialId)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/5 text-foreground"
                  : disabled
                  ? "border-border bg-background/50 text-muted-foreground opacity-50 cursor-not-allowed"
                  : "border-border bg-background hover:border-primary/50 hover:bg-primary/5 text-foreground cursor-pointer"
              )}
            >
              <div
                className={cn(
                  "h-4 w-4 shrink-0 rounded border-2 flex items-center justify-center transition-colors",
                  isSelected
                    ? "border-primary bg-primary"
                    : "border-muted-foreground/40"
                )}
              >
                {isSelected && (
                  <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium leading-snug truncate">
                  {m.trial?.title ?? m.trialId}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Score: {Math.round(m.overallScore)} · {m.status}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full text-[9px] font-bold px-2 py-0.5 border",
                  getStatusColor(m.status)
                )}
              >
                {m.status.charAt(0)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Comparison header row ────────────────────────────────────────────────────

function ScoreComparisonBar({ matches }: { matches: any[] }) {
  if (matches.length === 0) return null;
  const maxScore = Math.max(...matches.map((m) => m.overallScore));

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Score Comparison
      </p>
      <div className="space-y-2">
        {matches.map((m, i) => {
          const score = Math.round(m.overallScore);
          const barColor = getScoreColor(score);
          const widthPct = (m.overallScore / 100) * 100;
          return (
            <div key={m.trialId}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground truncate flex-1 mr-2">
                  {m.trial?.title
                    ? m.trial.title.length > 40
                      ? m.trial.title.slice(0, 40) + "…"
                      : m.trial.title
                    : `Trial ${i + 1}`}
                </p>
                <span className="text-xs font-bold font-display shrink-0" style={{ color: barColor }}>
                  {score}
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: barColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${widthPct}%` }}
                  transition={{ duration: 0.9, ease: "easeOut", delay: i * 0.15 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main page inner ──────────────────────────────────────────────────────────

function ComparePageInner() {
  const searchParams = useSearchParams();
  const patientParam = searchParams.get("patient") ?? "";
  const trialsParam = searchParams.get("trials") ?? "";

  const initialTrialIds = trialsParam
    ? trialsParam.split(",").filter(Boolean).slice(0, 3)
    : [];

  const patients = useQuery(api.patients.listAll);

  // Local state for patient / trial selection
  const [patientId, setPatientId] = useState(patientParam);
  const [selectedTrialIds, setSelectedTrialIds] = useState<string[]>(initialTrialIds);

  const allMatches = useQuery(
    api.matching.getResultsForPatient,
    patientId ? { patientId: patientId as Id<"patients"> } : "skip"
  );

  const compareData = useQuery(
    api.matching.getCompareMatches,
    patientId && selectedTrialIds.length > 0
      ? {
          patientId: patientId as Id<"patients">,
          trialIds: selectedTrialIds as Id<"trials">[],
        }
      : "skip"
  );

  const selectedPatientData = patients?.find((p) => p._id === patientId);

  function toggleTrial(id: string) {
    setSelectedTrialIds((prev: string[]) => {
      if (prev.includes(id)) return prev.filter((t: string) => t !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  const [showMobilePanel, setShowMobilePanel] = useState(false);

  const columnCount = compareData?.length ?? 0;

  /* ── Shared panel content ── */
  const panelContent = (
    <>
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Patient selector */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
            Patient
          </label>
          <select
            value={patientId}
            onChange={(e) => {
              setPatientId(e.target.value);
              setSelectedTrialIds([]);
            }}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
          >
            <option value="">— Choose a patient —</option>
            {patients?.map((p) => (
              <option key={p._id} value={p._id}>
                {p.patientCode} · {p.demographics.age}y {p.demographics.sex}
              </option>
            ))}
          </select>
        </div>

        {/* Patient summary */}
        {selectedPatientData && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary text-sm font-bold font-display flex items-center justify-center">
                {selectedPatientData.patientCode.slice(-3)}
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">
                  {selectedPatientData.patientCode}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedPatientData.demographics.age}y · {selectedPatientData.demographics.sex}
                </p>
              </div>
            </div>
            {selectedPatientData.conditions.slice(0, 2).map((c, i) => (
              <p key={`cond-${i}-${c.code}`} className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-primary inline-block" />
                {c.name}
              </p>
            ))}
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedPatientData.location.city},{" "}
              {selectedPatientData.location.state}
            </p>
          </motion.div>
        )}

        {/* Trial selector */}
        {patientId && (
          <>
            {!allMatches ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="h-4 w-4 rounded-full border-2 border-primary/40 border-t-primary animate-spin" />
                Loading matches…
              </div>
            ) : allMatches.length === 0 ? (
              <div className="rounded-xl border border-border bg-secondary/40 p-4 text-center">
                <AlertCircle className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No match results yet.
                </p>
                <Link
                  href={`/match?patient=${patientId}`}
                  className="text-xs text-primary hover:underline mt-1 inline-block"
                >
                  Run matching first →
                </Link>
              </div>
            ) : (
              <SelectorPanel
                patientId={patientId}
                selectedTrialIds={selectedTrialIds}
                onToggleTrial={toggleTrial}
                allMatches={allMatches}
              />
            )}
          </>
        )}

        {/* Score comparison bar */}
        {compareData && compareData.length > 1 && (
          <ScoreComparisonBar matches={compareData} />
        )}
      </div>

      {/* Footer hint */}
      <div className="p-4 border-t border-border">
        <p className="text-[11px] text-muted-foreground text-center">
          Select 2–3 trials to compare side by side
        </p>
      </div>
    </>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      {/* Left panel — desktop */}
      <div className="hidden md:flex w-80 border-r border-border bg-card flex-col shrink-0 shadow-sm">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/match"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="font-display text-xl font-bold text-foreground">
              Compare Trials
            </h1>
          </div>
          <p className="text-sm text-muted-foreground ml-6">
            Side-by-side eligibility view
          </p>
        </div>
        {panelContent}
      </div>

      {/* Left panel — mobile drawer */}
      <AnimatePresence>
        {showMobilePanel && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobilePanel(false)}
            />
            <motion.div
              className="fixed inset-y-0 left-0 z-50 w-80 bg-card shadow-xl flex flex-col md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      href="/match"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <h1 className="font-display text-xl font-bold text-foreground">
                      Compare Trials
                    </h1>
                  </div>
                  <p className="text-sm text-muted-foreground ml-6">
                    Side-by-side eligibility view
                  </p>
                </div>
                <button
                  onClick={() => setShowMobilePanel(false)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                  aria-label="Close panel"
                >
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>
              {panelContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar with toggle */}
        <div className="flex md:hidden items-center gap-3 border-b border-border bg-card px-4 py-3">
          <button
            onClick={() => setShowMobilePanel(true)}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Open controls panel"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Controls
          </button>
          {selectedPatientData && (
            <span className="text-xs text-muted-foreground truncate">
              {selectedPatientData.patientCode}
            </span>
          )}
        </div>

        {/* Header bar */}
        <div className="border-b border-border bg-card px-6 py-3 flex items-center gap-4">
          <GitCompare className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            {columnCount > 0
              ? `Comparing ${columnCount} trial${columnCount > 1 ? "s" : ""}`
              : "Trial Comparison View"}
          </span>
          {selectedPatientData && (
            <>
              <span className="text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground">
                {selectedPatientData.patientCode}
              </span>
            </>
          )}
        </div>

        {/* Columns area */}
        <div className="flex-1 overflow-y-auto p-6">
          {!patientId ? (
            <EmptyState
              icon={<Users className="h-8 w-8 text-muted-foreground/50" />}
              title="Select a patient"
              description="Choose a patient from the left panel to begin comparing trials."
            />
          ) : selectedTrialIds.length === 0 ? (
            <EmptyState
              icon={<GitCompare className="h-8 w-8 text-muted-foreground/50" />}
              title="Select trials to compare"
              description="Pick 2 or 3 trials from the left panel to see a side-by-side comparison."
            />
          ) : !compareData ? (
            <div className="flex items-center justify-center h-48">
              <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
          ) : compareData.length === 0 ? (
            <EmptyState
              icon={<AlertCircle className="h-8 w-8 text-muted-foreground/50" />}
              title="No comparison data"
              description="The selected trials don't have match results for this patient."
            />
          ) : (
            <div
              className={cn(
                "grid gap-4 items-start",
                compareData.length === 1
                  ? "grid-cols-1 max-w-lg mx-auto"
                  : compareData.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              )}
            >
              {compareData.map((match: any, i: number) => (
                <TrialColumn
                  key={match.trialId}
                  match={match}
                  colIndex={i}
                  columnCount={compareData.length}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Empty state helper ───────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
      <div className="rounded-full bg-secondary border border-border p-5 mb-4">
        {icon}
      </div>
      <p className="font-display font-semibold text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground mt-2">{description}</p>
    </div>
  );
}

// ─── Page export ─────────────────────────────────────────────────────────────

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[100dvh]">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      }
    >
      <ComparePageInner />
    </Suspense>
  );
}
