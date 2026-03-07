"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  Building2,
  FlaskConical,
  Pill,
  Activity,
  Stethoscope,
  Target,
  Info,
  ExternalLink,
  Users,
} from "lucide-react";
import Link from "next/link";
import { cn, getStatusColor, getScoreColor, formatScore } from "@/lib/utils";
import { use } from "react";
import { PdfExportButton } from "@/components/match/PdfExportButton";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

// ─── Score Ring ───────────────────────────────────────────────────────────────

function ScoreRing({
  score,
  size = 120,
}: {
  score: number;
  size?: number;
}) {
  const radius = (size - 16) / 2;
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
          strokeWidth="8"
          fill="none"
          className="text-border"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold font-display" style={{ color }}>
          {Math.round(score)}
        </span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

// ─── Category Icon ─────────────────────────────────────────────────────────────

function CategoryIcon({ category }: { category: string }) {
  const cat = category?.toUpperCase();
  if (cat === "AGE") return <Users className="h-3.5 w-3.5" />;
  if (cat === "LAB") return <FlaskConical className="h-3.5 w-3.5" />;
  if (cat === "MEDICATION" || cat === "DRUG")
    return <Pill className="h-3.5 w-3.5" />;
  if (cat === "DIAGNOSIS" || cat === "CONDITION" || cat === "DISEASE")
    return <Stethoscope className="h-3.5 w-3.5" />;
  if (cat === "COMORBIDITY") return <Activity className="h-3.5 w-3.5" />;
  return <Target className="h-3.5 w-3.5" />;
}

// ─── Criterion Row ─────────────────────────────────────────────────────────────

function CriterionRow({
  criterion,
  index,
}: {
  criterion: {
    type: string;
    category: string;
    rawText: string;
    passed: boolean;
    reason: string;
    criteriaId?: Id<"criteria">;
  };
  index: number;
}) {
  const isInclusion = criterion.type === "INCLUSION";
  const passed = criterion.passed;
  // Unevaluated criteria have one of these reason prefixes (set by matching engine)
  const isUnevaluated =
    criterion.reason.startsWith("Cannot evaluate") ||
    criterion.reason.startsWith("Lab data for") ||
    criterion.reason.startsWith("Not evaluated") ||
    criterion.reason.toLowerCase().includes("assumed") ||
    criterion.reason.toLowerCase().includes("benefit");
  const isProblematic =
    !isUnevaluated && ((isInclusion && !passed) || (!isInclusion && !passed));

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border",
        isUnevaluated
          ? "bg-amber-50/80 border-amber-200"
          : isProblematic
          ? "bg-red-50/80 border-red-200"
          : "bg-emerald-50/60 border-emerald-200"
      )}
    >
      <div className="mt-0.5 shrink-0">
        {isUnevaluated ? (
          <AlertCircle className="h-4 w-4 text-amber-500" />
        ) : isProblematic ? (
          <XCircle className="h-4 w-4 text-red-500" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded",
              isInclusion
                ? "bg-blue-100 text-blue-700"
                : "bg-purple-100 text-purple-700"
            )}
          >
            <CategoryIcon category={criterion.category} />
            {criterion.type}
          </span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {criterion.category}
          </span>
          {isUnevaluated && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
              Needs Review
            </span>
          )}
        </div>
        <p className="text-sm text-foreground leading-snug">{criterion.rawText}</p>
        <p
          className={cn(
            "text-xs mt-1",
            isUnevaluated ? "text-amber-600" : isProblematic ? "text-red-600" : "text-emerald-600"
          )}
        >
          {criterion.reason}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Explainability Radar Chart ───────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  AGE: "Age",
  DIAGNOSIS: "Diagnosis",
  LAB: "Labs",
  MEDICATION: "Medication",
  COMORBIDITY: "Comorbidity",
  PROCEDURE: "Procedure",
  LIFESTYLE: "Lifestyle",
  OTHER: "Other",
};

function ExplainabilityChart({
  categoryBreakdown,
}: {
  categoryBreakdown: Record<string, { total: number; passed: number }>;
}) {
  const data = Object.entries(categoryBreakdown)
    .filter(([, v]) => v.total > 0)
    .map(([cat, v]) => ({
      category: CATEGORY_LABELS[cat] ?? cat,
      score: Math.round((v.passed / v.total) * 100),
      passed: v.passed,
      total: v.total,
    }));

  if (data.length < 3) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="rounded-xl border border-border bg-card shadow-sm p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
        Eligibility Radar
      </p>
      <p className="text-xs text-muted-foreground mb-4">
        Pass rate by criteria category (100 = all criteria met)
      </p>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: "#6b7280" }}
          />
          <Radar
            name="Pass Rate"
            dataKey="score"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={{ r: 3, fill: "#6366f1" }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const entry = payload[0].payload as { category: string; score: number; passed: number; total: number };
              return (
                <div className="rounded-lg border border-border bg-card shadow-lg px-3 py-2 text-xs">
                  <p className="font-semibold text-foreground">{entry.category}</p>
                  <p className="text-muted-foreground mt-0.5">
                    {entry.passed}/{entry.total} criteria met ({entry.score}%)
                  </p>
                </div>
              );
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function MatchDetailPage({
  params,
}: {
  params: Promise<{ patientId: string; trialId: string }>;
}) {
  const { patientId, trialId } = use(params);

  const matchDetail = useQuery(api.matching.getMatchDetail, {
    patientId: patientId as Id<"patients">,
    trialId: trialId as Id<"trials">,
  });

  if (matchDetail === undefined) {
    return (
      <div className="flex items-center justify-center h-[100dvh]">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading match details…</p>
        </div>
      </div>
    );
  }

  if (matchDetail === null) {
    return (
      <div className="flex items-center justify-center h-[100dvh]">
        <div className="text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto" />
          <p className="text-foreground font-semibold">Match not found</p>
          <p className="text-sm text-muted-foreground">
            This match may not have been run yet.
          </p>
          <Link
            href="/match"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Matching Engine
          </Link>
        </div>
      </div>
    );
  }

  const { trial, patient, matchedCriteria, overallScore, status, explanation } =
    matchDetail;

  const inclusions = matchedCriteria.filter((c) => c.type === "INCLUSION");
  const exclusions = matchedCriteria.filter((c) => c.type === "EXCLUSION");
  const passedInclusions = inclusions.filter((c) => c.passed).length;
  const passedExclusions = exclusions.filter((c) => c.passed).length;
  const failedExclusions = exclusions.filter((c) => !c.passed).length;
  const assumedCount = matchedCriteria.filter(
    (c) =>
      c.reason.startsWith("Cannot evaluate") ||
      c.reason.startsWith("Lab data for") ||
      c.reason.startsWith("Not evaluated") ||
      c.reason.toLowerCase().includes("assumed") ||
      c.reason.toLowerCase().includes("benefit")
  ).length;

  const categoryBreakdown = matchedCriteria.reduce(
    (acc, c) => {
      const cat = c.category || "OTHER";
      if (!acc[cat]) acc[cat] = { total: 0, passed: 0 };
      acc[cat].total++;
      if (c.passed) acc[cat].passed++;
      return acc;
    },
    {} as Record<string, { total: number; passed: number }>
  );

  return (
    <div className="h-[100dvh] overflow-y-auto bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border shadow-sm px-6 py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <Link
              href={`/match?patient=${patientId}`}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Results
            </Link>
            <span className="text-border">·</span>
            <span className="text-sm text-muted-foreground font-medium">
              Match Detail
            </span>
          </div>
          <div className="flex items-center gap-3">
            <PdfExportButton
              data={{
                patient: {
                  patientCode: patient?.patientCode ?? "Unknown",
                  demographics: patient?.demographics ?? { age: 0, sex: "Unknown" },
                  conditions: patient?.conditions ?? [],
                  location: patient?.location ?? { city: "", state: "", country: "" },
                },
                trial: {
                  nctId: trial?.nctId,
                  title: trial?.title ?? "Unknown Trial",
                  sponsor: trial?.sponsor ?? "Unknown",
                  phase: trial?.phase ?? "N/A",
                  status: trial?.status ?? "Unknown",
                  conditions: trial?.conditions ?? [],
                  locations: trial?.locations ?? [],
                },
                match: {
                  overallScore,
                  status,
                  explanation: explanation ?? "",
                  matchedCriteria: matchedCriteria ?? [],
                  distance: matchDetail.distance,
                  nearestSite: matchDetail.nearestSite,
                },
              }}
              className="flex items-center gap-1.5 text-sm text-foreground hover:text-primary transition-colors"
            />
            {trial?.nctId && (
              <a
                href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View on ClinicalTrials.gov
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Hero: Patient + Trial + Score */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center"
        >
          {/* Patient card */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Patient
            </p>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 text-primary text-sm font-bold font-display flex items-center justify-center">
                {patient?.patientCode?.slice(-3) ?? "???"}
              </div>
              <div>
                <p className="font-bold text-foreground font-display">
                  {patient?.patientCode}
                </p>
                <p className="text-sm text-muted-foreground">
                  {patient?.demographics?.age}y · {patient?.demographics?.sex}
                </p>
              </div>
            </div>
            <div className="space-y-1.5">
              {patient?.conditions?.slice(0, 3).map((c, i) => (
                <p
                  key={`cond-${i}-${c.code}`}
                  className="text-xs text-foreground flex items-center gap-1.5"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
                  {c.name}
                </p>
              ))}
            </div>
            {patient?.location && (
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {patient.location.city}, {patient.location.state}
              </p>
            )}
          </div>

          {/* Score ring */}
          <div className="flex flex-col items-center gap-3 order-first md:order-none">
            <ScoreRing score={overallScore} size={130} />
            <span
              className={cn(
                "text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border",
                getStatusColor(status)
              )}
            >
              {status}
            </span>
            {matchDetail.distance !== undefined && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {matchDetail.distance} km away
              </p>
            )}
          </div>

          {/* Trial card */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Clinical Trial
            </p>
            <p className="font-bold text-foreground font-display leading-snug mb-3">
              {trial?.title}
            </p>
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-3 w-3 shrink-0" />
                {trial?.sponsor}
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <FlaskConical className="h-3 w-3 shrink-0" />
                {trial?.phase} · {trial?.status}
              </p>
              {trial?.conditions && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Stethoscope className="h-3 w-3 shrink-0" />
                  {trial.conditions.slice(0, 2).join(", ")}
                </p>
              )}
              {matchDetail.nearestSite && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {matchDetail.nearestSite}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* AI Explanation */}
        {explanation && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl border border-blue-200 bg-blue-50 p-5 flex gap-3"
          >
            <Info className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
                Eligibility Summary
              </p>
              <p className="text-sm text-blue-900 leading-relaxed">{explanation}</p>
            </div>
          </motion.div>
        )}

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
        >
          {[
            {
              label: "Inclusion Met",
              value: `${passedInclusions}/${inclusions.length}`,
              color: "text-emerald-700",
              bg: "bg-emerald-50 border-emerald-200",
            },
            {
              label: "Exclusion Passed",
              value: `${passedExclusions}/${exclusions.length}`,
              color: "text-blue-700",
              bg: "bg-blue-50 border-blue-200",
            },
            {
              label: "Exclusions Failed",
              value: String(failedExclusions),
              color: failedExclusions > 0 ? "text-red-700" : "text-emerald-700",
              bg:
                failedExclusions > 0
                  ? "bg-red-50 border-red-200"
                  : "bg-emerald-50 border-emerald-200",
            },
            {
              label: "Assumed",
              value: String(assumedCount),
              color: assumedCount > 0 ? "text-amber-700" : "text-muted-foreground",
              bg: assumedCount > 0 ? "bg-amber-50 border-amber-200" : "bg-muted/50 border-border",
            },
            {
              label: "Overall Score",
              value: formatScore(overallScore),
              color: "text-foreground",
              bg: "bg-card border-border",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn("rounded-xl border p-4", stat.bg)}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                {stat.label}
              </p>
              <p className={cn("text-2xl font-bold font-display", stat.color)}>
                {stat.value}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Explainability radar chart */}
        <ExplainabilityChart categoryBreakdown={categoryBreakdown} />

        {/* Category breakdown */}
        {Object.keys(categoryBreakdown).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-xl border border-border bg-card shadow-sm p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Criteria by Category
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Object.entries(categoryBreakdown).map(([cat, stats]) => {
                const pct = Math.round((stats.passed / stats.total) * 100);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-foreground capitalize">
                        {cat.toLowerCase()}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {stats.passed}/{stats.total}
                      </span>
                    </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: getScoreColor(pct),
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Criteria breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inclusion criteria */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
              Inclusion Criteria
              <span className="text-muted-foreground font-normal normal-case tracking-normal">
                ({passedInclusions}/{inclusions.length} met)
              </span>
            </h2>
            {inclusions.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                No inclusion criteria evaluated
              </p>
            ) : (
              <div className="space-y-2">
                {inclusions.map((c, i) => (
                  <CriterionRow key={i} criterion={c} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Exclusion criteria */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
              <XCircle className="h-4 w-4 text-purple-500" />
              Exclusion Criteria
              <span className="text-muted-foreground font-normal normal-case tracking-normal">
                ({passedExclusions}/{exclusions.length} cleared)
              </span>
            </h2>
            {exclusions.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                No exclusion criteria evaluated
              </p>
            ) : (
              <div className="space-y-2">
                {exclusions.map((c, i) => (
                  <CriterionRow key={i} criterion={c} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full eligibility text */}
        {trial?.eligibilityText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-border bg-muted/30 p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Full Eligibility Text
            </p>
            <pre className="text-xs text-foreground whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">
              {trial.eligibilityText}
            </pre>
          </motion.div>
        )}

        {/* Trial locations */}
        {trial?.locations && trial.locations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="rounded-xl border border-border bg-card shadow-sm p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              Trial Sites
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {trial.locations.map((loc, i) => (
                <div
                  key={i}
                  className={cn(
                    "text-xs rounded-lg border p-3",
                    matchDetail.nearestSite?.includes(loc.facility)
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-muted/30"
                  )}
                >
                  <p className="font-medium text-foreground">{loc.facility}</p>
                  <p className="text-muted-foreground mt-0.5">
                    {loc.city}
                    {loc.state ? `, ${loc.state}` : ""} · {loc.country}
                  </p>
                  {matchDetail.nearestSite?.includes(loc.facility) && (
                    <p className="text-primary font-semibold mt-1 flex items-center gap-1 text-xs">
                      <MapPin className="h-2.5 w-2.5" />
                      Nearest site · {matchDetail.distance} km
                    </p>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="pb-12" />
      </div>
    </div>
  );
}
