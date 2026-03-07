"use client";

import { useQuery, useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitMerge,
  Users,
  Loader2,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  Building,
  Target,
  BarChart3,
  RefreshCw,
  Info,
  GitCompare,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn, getStatusColor, formatScore, getScoreColor } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";

function MatchPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preSelectedPatient = searchParams.get("patient");

  const patients = useQuery(api.patients.listAll);
  const [selectedPatient, setSelectedPatient] = useState<string>(
    preSelectedPatient ?? ""
  );
  const [running, setRunning] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedMatch, setExpandedMatch] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const runMatch = useAction(api.matching.runMatchForPatient);
  const clearMatches = useMutation(api.matching.clearMatchesForPatient);

  const matchResults = useQuery(
    api.matching.getResultsForPatient,
    selectedPatient
      ? {
          patientId: selectedPatient as Id<"patients">,
          status: statusFilter !== "ALL" ? statusFilter : undefined,
          maxDistance: maxDistance,
        }
      : "skip"
  );

  const matchStats = useQuery(
    api.matching.getMatchStats,
    selectedPatient ? { patientId: selectedPatient as Id<"patients"> } : "skip"
  );

  const selectedPatientData = patients?.find((p) => p._id === selectedPatient);

  useEffect(() => {
    if (preSelectedPatient) setSelectedPatient(preSelectedPatient);
  }, [preSelectedPatient]);

  const handleRunMatch = async () => {
    if (!selectedPatient) {
      toast.error("Please select a patient first");
      return;
    }
    setRunning(true);
    try {
      const result = await runMatch({
        patientId: selectedPatient as Id<"patients">,
        maxDistanceKm: maxDistance,
      });
      toast.success(
        `Matched against ${result.matched} trials — ${result.eligible} eligible, ${result.potential} potential`
      );
    } catch (err) {
      toast.error("Matching failed: " + String(err));
    } finally {
      setRunning(false);
    }
  };

  const toggleCompareSelect = (trialId: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(trialId)) return prev.filter((t) => t !== trialId);
      if (prev.length >= 3) return prev;
      return [...prev, trialId];
    });
  };

  const handleGoCompare = () => {
    if (!selectedPatient || selectedForCompare.length < 2) return;
    router.push(`/compare?patient=${selectedPatient}&trials=${selectedForCompare.join(",")}`);
  };

  const [showMobilePanel, setShowMobilePanel] = useState(false);

  /* ── Shared panel controls content ── */
  const panelContent = (
    <>
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Patient selector */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
            Select Patient
          </label>
          <select
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
          >
            <option value="">— Choose a patient —</option>
            {patients?.map((p) => (
              <option key={p._id} value={p._id}>
                {p.patientCode} · {p.demographics.age}y{" "}
                {p.demographics.sex}
              </option>
            ))}
          </select>
        </div>

        {/* Patient profile summary */}
        {selectedPatientData && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-secondary/40 p-4 space-y-3"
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
                  {selectedPatientData.demographics.age}y ·{" "}
                  {selectedPatientData.demographics.sex}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              {selectedPatientData.conditions.slice(0, 3).map((c, i) => (
                <p key={`cond-${i}-${c.code}`} className="text-xs text-foreground flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-primary inline-block" />
                  {c.name}
                </p>
              ))}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedPatientData.location.city},{" "}
              {selectedPatientData.location.state}
            </p>
          </motion.div>
        )}

        {/* Distance filter */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
            Max Distance (km)
          </label>
          <select
            value={maxDistance ?? ""}
            onChange={(e) =>
              setMaxDistance(e.target.value ? parseInt(e.target.value) : undefined)
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
          >
            <option value="">No limit</option>
            <option value="100">100 km</option>
            <option value="250">250 km</option>
            <option value="500">500 km</option>
            <option value="1000">1,000 km</option>
          </select>
        </div>

        {/* Status filter */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
            Filter Results
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {["ALL", "ELIGIBLE", "POTENTIAL", "INELIGIBLE"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-medium transition-colors",
                  statusFilter === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Run button */}
      <div className="p-5 border-t border-border">
        <button
          onClick={handleRunMatch}
          disabled={running || !selectedPatient}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Eligibility…
            </>
          ) : (
            <>
              <GitMerge className="h-4 w-4" />
              Run Match Analysis
            </>
          )}
        </button>
        {selectedPatient && matchResults && matchResults.length > 0 && (
          <button
            onClick={async () => {
              await clearMatches({ patientId: selectedPatient as Id<"patients"> });
              toast.success("Match results cleared");
            }}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl border border-border py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Clear Results
          </button>
        )}
        <p className="text-[11px] text-muted-foreground text-center mt-2">
          Evaluates all {"{"}trials{"}"} in database
        </p>
      </div>
    </>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      {/* Left panel: Controls — desktop */}
      <div className="hidden md:flex w-80 border-r border-border bg-card flex-col shrink-0 shadow-sm">
        <div className="p-6 border-b border-border">
          <h1 className="font-display text-xl font-bold text-foreground">
            Matching Engine
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            AI-powered trial eligibility
          </p>
        </div>
        {panelContent}
      </div>

      {/* Left panel: Controls — mobile drawer */}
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
                  <h1 className="font-display text-xl font-bold text-foreground">
                    Matching Engine
                  </h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    AI-powered trial eligibility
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

      {/* Right panel: Results */}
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
              {selectedPatientData.patientCode} · {selectedPatientData.demographics.age}y {selectedPatientData.demographics.sex}
            </span>
          )}
        </div>

        {/* Stats bar */}
        {matchStats && matchStats.total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-b border-border bg-card px-6 py-3"
          >
            <div className="flex flex-wrap items-center gap-4 md:gap-8">
              <StatChip
                label="Total"
                value={matchStats.total}
                color="text-foreground"
              />
              <StatChip
                label="Eligible"
                value={matchStats.eligible}
                color="text-emerald-600"
              />
              <StatChip
                label="Potential"
                value={matchStats.potential}
                color="text-amber-600"
              />
              <StatChip
                label="Ineligible"
                value={matchStats.ineligible}
                color="text-red-600"
              />
              <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
                <BarChart3 className="h-3.5 w-3.5" />
                Avg score:{" "}
                <span className="font-semibold text-foreground">
                  {Math.round(matchStats.avgScore)}%
                </span>
                <div className="w-px h-4 bg-border mx-1" />
                <button
                  onClick={() => {
                    setCompareMode((v) => !v);
                    setSelectedForCompare([]);
                  }}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors",
                    compareMode
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground hover:text-foreground hover:border-primary/50"
                  )}
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  {compareMode ? "Cancel Compare" : "Compare"}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results list */}
        <div className="flex-1 overflow-y-auto p-6 relative">
          {!selectedPatient ? (
            <NoPatientSelected />
          ) : running ? (
            <RunningState />
          ) : !matchResults ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : matchResults.length === 0 ? (
            <EmptyResults onRun={handleRunMatch} />
          ) : (
            <div className="space-y-3 max-w-3xl">
              {compareMode && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-muted-foreground"
                >
                  Select 2–3 trials to compare side by side ({selectedForCompare.length}/3 selected)
                </motion.p>
              )}
              {matchResults.map((match, i) => (
                <MatchCard
                  key={match._id}
                  match={match}
                  index={i}
                  expanded={!compareMode && expandedMatch === match._id}
                  onToggle={() => {
                    if (compareMode) {
                      toggleCompareSelect(match.trialId);
                    } else {
                      setExpandedMatch(expandedMatch === match._id ? null : match._id);
                    }
                  }}
                  compareMode={compareMode}
                  selectedForCompare={selectedForCompare.includes(match.trialId)}
                  disabledForCompare={!selectedForCompare.includes(match.trialId) && selectedForCompare.length >= 3}
                />
              ))}
            </div>
          )}

          {/* Floating Compare CTA */}
          <AnimatePresence>
            {compareMode && selectedForCompare.length >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="fixed bottom-6 right-6 z-50"
              >
                <button
                  onClick={handleGoCompare}
                  className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
                >
                  <GitCompare className="h-4 w-4" />
                  Compare {selectedForCompare.length} Trials
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function MatchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[100dvh]">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    }>
      <MatchPageInner />
    </Suspense>
  );
}

function StatChip({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("text-xl font-bold font-display", color)}>{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function MatchCard({
  match,
  index,
  expanded,
  onToggle,
  compareMode = false,
  selectedForCompare = false,
  disabledForCompare = false,
}: {
  match: any;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  compareMode?: boolean;
  selectedForCompare?: boolean;
  disabledForCompare?: boolean;
}) {
  const score = Math.round(match.overallScore);
  const scoreColor = getScoreColor(score);
  const trial = match.trial;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
        className={cn(
          "rounded-xl border overflow-hidden transition-all",
          disabledForCompare && "opacity-40",
          selectedForCompare
            ? "border-primary ring-2 ring-primary/20 bg-primary/5"
            : match.status === "ELIGIBLE"
            ? "border-emerald-200 bg-emerald-50/60"
            : match.status === "POTENTIAL"
            ? "border-amber-200 bg-amber-50/60"
            : "border-border bg-card shadow-sm"
        )}
    >
      {/* Card header */}
      <div
        className={cn(
          "flex items-center gap-4 p-4",
          disabledForCompare ? "cursor-not-allowed" : "cursor-pointer"
        )}
        onClick={disabledForCompare ? undefined : onToggle}
      >
        {/* Compare checkbox */}
        {compareMode && (
          <div
            className={cn(
              "shrink-0 h-5 w-5 rounded border-2 flex items-center justify-center transition-colors",
              selectedForCompare
                ? "border-primary bg-primary"
                : "border-muted-foreground/40 bg-background"
            )}
          >
            {selectedForCompare && (
              <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />
            )}
          </div>
        )}
        {/* Score ring */}
        <ScoreRing score={score} color={scoreColor} />

        {/* Trial info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className={cn(
                "rounded-full text-[10px] font-bold px-2 py-0.5 border",
                getStatusColor(match.status)
              )}
            >
              {match.status}
            </span>
            {trial && (
              <span className="text-[10px] text-muted-foreground">
                {trial.phase}
              </span>
            )}
          </div>
          <p className="font-semibold text-sm text-foreground leading-snug truncate">
            {trial?.title ?? "Unknown Trial"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {trial?.sponsor} · {match.metRequired}/{match.totalCriteria} criteria met
            {match.assumedCount && match.assumedCount > 0 && (
              <span className="text-amber-600 ml-1">
                ({match.assumedCount} assumed)
              </span>
            )}
          </p>
        </div>

        {/* Distance + expand */}
        <div className="flex items-center gap-3 shrink-0">
          {match.distance && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {match.distance} km
            </span>
          )}
          {!compareMode && (
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                expanded && "rotate-180"
              )}
            />
          )}
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-border/60 pt-4">
              {/* Explanation */}
              <div className="rounded-lg bg-muted/50 border border-border p-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  AI Explanation
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {match.explanation}
                </p>
              </div>

              {/* Criteria breakdown */}
              <div className="grid grid-cols-2 gap-3">
                {/* Passed */}
                <div>
                  <p className="text-xs font-semibold text-emerald-600 mb-1.5">
                    ✓ Met Criteria ({match.matchedCriteria?.filter((c: any) => c.passed).length ?? 0})
                  </p>
                  <div className="space-y-1">
                    {match.matchedCriteria
                      ?.filter((c: any) => c.passed)
                      .slice(0, 4)
                      .map((c: any, i: number) => (
                        <div key={i} className="flex gap-1.5 text-xs">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-px" />
                          <span className="text-muted-foreground leading-snug">
                            {c.reason}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Failed */}
                <div>
                  <p className="text-xs font-semibold text-red-600 mb-1.5">
                    ✗ Failed Criteria ({match.matchedCriteria?.filter((c: any) => !c.passed).length ?? 0})
                  </p>
                  <div className="space-y-1">
                    {match.matchedCriteria
                      ?.filter((c: any) => !c.passed)
                      .slice(0, 4)
                      .map((c: any, i: number) => (
                        <div key={i} className="flex gap-1.5 text-xs">
                          <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0 mt-px" />
                          <span className="text-muted-foreground leading-snug">
                            {c.reason}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {trial?.nctId && (
                <a
                  href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  View on ClinicalTrials.gov →
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ScoreRing({
  score,
  color,
}: {
  score: number;
  color: string;
}) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative h-12 w-12 shrink-0">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-border"
        />
        <motion.circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[11px] font-bold font-display text-foreground">
          {score}
        </span>
      </div>
    </div>
  );
}

function NoPatientSelected() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
      <div className="rounded-full bg-secondary border border-border p-5 mb-4">
        <Users className="h-8 w-8 text-muted-foreground/50" />
      </div>
      <p className="font-display font-semibold text-foreground">
        Select a patient to begin
      </p>
      <p className="text-sm text-muted-foreground mt-2">
        Choose a patient from the left panel, then click "Run Match Analysis" to
        find eligible clinical trials.
      </p>
    </div>
  );
}

function RunningState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="relative mb-6">
        <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <GitMerge className="absolute inset-0 m-auto h-6 w-6 text-primary" />
      </div>
      <p className="font-display font-semibold text-foreground">
        Running Eligibility Analysis
      </p>
      <p className="text-sm text-muted-foreground mt-2">
        Evaluating criteria against all indexed trials…
      </p>
    </div>
  );
}

function EmptyResults({ onRun }: { onRun: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
      <div className="rounded-full bg-secondary border border-border p-5 mb-4">
        <Target className="h-8 w-8 text-muted-foreground/50" />
      </div>
      <p className="font-display font-semibold text-foreground">No results yet</p>
      <p className="text-sm text-muted-foreground mt-2 mb-4">
        Click "Run Match Analysis" to evaluate this patient against all clinical
        trials in the database.
      </p>
      <button
        onClick={onRun}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <GitMerge className="h-4 w-4" />
        Run Analysis
      </button>
    </div>
  );
}
