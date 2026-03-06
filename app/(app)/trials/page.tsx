"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import {
  FlaskConical,
  Search,
  MapPin,
  Calendar,
  ChevronRight,
  Loader2,
  Download,
  RefreshCw,
  Building,
  CheckCircle2,
  XCircle,
  Info,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn, truncate } from "@/lib/utils";
import Link from "next/link";

const PHASES = ["All", "Phase 1", "Phase 2", "Phase 3", "Phase 4"];
const CONDITIONS = [
  "Diabetes",
  "Cancer",
  "Cardiovascular",
  "Rheumatoid Arthritis",
  "Multiple Sclerosis",
  "Crohn's Disease",
];

export default function TrialsPage() {
  const trials = useQuery(api.trials.listAll);
  const importTrials = useAction(api.trialsNode.importFromCTGov);
  const [search, setSearch] = useState("");
  const [phase, setPhase] = useState("All");
  const [importing, setImporting] = useState(false);
  const [importCondition, setImportCondition] = useState("Diabetes");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = (trials ?? []).filter((t) => {
    const matchSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.sponsor.toLowerCase().includes(search.toLowerCase()) ||
      t.conditions.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    const matchPhase = phase === "All" || t.phase === phase;
    return matchSearch && matchPhase;
  });

  const handleImport = async () => {
    setImporting(true);
    try {
      const result = await importTrials({
        condition: importCondition,
        maxStudies: 15,
        parseCriteria: true,
      });
      toast.success(
        `Imported ${result.imported} trials for "${importCondition}"`
      );
    } catch (err) {
      toast.error("Import failed: " + String(err));
    } finally {
      setImporting(false);
    }
  };

  const selectedTrial = trials?.find((t) => t._id === selected);

  return (
    <div className="flex h-screen">
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-border bg-card px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">
                Trial Explorer
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {trials?.length ?? 0} clinical trials indexed
              </p>
            </div>
            {/* Import from CT.gov */}
            <div className="flex items-center gap-3">
              <select
                value={importCondition}
                onChange={(e) => setImportCondition(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {CONDITIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button
                onClick={handleImport}
                disabled={importing}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-secondary transition-colors disabled:opacity-50"
              >
                {importing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Import from CT.gov
              </button>
            </div>
          </div>

          {/* Search + Filters */}
          <div className="flex items-center gap-3 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search trials by title, sponsor, condition…"
                className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
            <div className="flex gap-1.5">
              {PHASES.map((p) => (
                <button
                  key={p}
                  onClick={() => setPhase(p)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    phase === p
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trial Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {!trials ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filtered.map((trial, i) => (
                <motion.div
                  key={trial._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() =>
                    setSelected(selected === trial._id ? null : trial._id)
                  }
                  className={cn(
                    "rounded-xl border p-5 cursor-pointer transition-all hover:shadow-sm",
                    selected === trial._id
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card hover:border-border/80"
                  )}
                >
                  {/* Phase + Status badges */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="rounded-full bg-violet-100 text-violet-700 text-[10px] font-semibold px-2 py-0.5">
                      {trial.phase}
                    </span>
                    <span
                      className={cn(
                        "rounded-full text-[10px] font-semibold px-2 py-0.5",
                        trial.status === "RECRUITING"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {trial.status}
                    </span>
                    {trial.isMockData && (
                      <span className="ml-auto rounded-full bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-0.5">
                        DEMO
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-sm text-foreground leading-snug mb-2">
                    {trial.title}
                  </h3>

                  {/* Sponsor */}
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                    <Building className="h-3 w-3" />
                    {trial.sponsor}
                  </p>

                  {/* Conditions */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {trial.conditions.slice(0, 3).map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-secondary text-muted-foreground text-[10px] px-2 py-0.5"
                      >
                        {truncate(c, 30)}
                      </span>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3 mt-auto">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {trial.locations.length > 0
                        ? `${trial.locations[0].city}, ${trial.locations[0].state}`
                        : "Multiple sites"}
                    </span>
                    {trial.criteriaCount !== undefined && (
                      <span>{trial.criteriaCount} criteria parsed</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Trial Detail Sidebar */}
      {selectedTrial && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 400, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="border-l border-border bg-card overflow-y-auto shrink-0"
        >
          <TrialDetail trial={selectedTrial} onClose={() => setSelected(null)} />
        </motion.aside>
      )}
    </div>
  );
}

function TrialDetail({
  trial,
  onClose,
}: {
  trial: any;
  onClose: () => void;
}) {
  const criteria = useQuery(api.criteria.getForTrial, { trialId: trial._id });
  const inclusions = criteria?.filter((c) => c.type === "INCLUSION") ?? [];
  const exclusions = criteria?.filter((c) => c.type === "EXCLUSION") ?? [];

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-violet-100 text-violet-700 text-[10px] font-semibold px-2 py-0.5">
              {trial.phase}
            </span>
            <span className="rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold px-2 py-0.5">
              {trial.status}
            </span>
          </div>
          <h2 className="font-display font-bold text-base text-foreground leading-tight">
            {trial.title}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-1.5 hover:bg-secondary transition-colors shrink-0"
        >
          <XCircle className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Building className="h-3.5 w-3.5" />
          {trial.sponsor}
        </p>
        <p className="flex items-center gap-2">
          <FlaskConical className="h-3.5 w-3.5" />
          {trial.intervention}
        </p>
        {trial.locations.length > 0 && (
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" />
            {trial.locations.map((l: any) => `${l.city}, ${l.state}`).join(" · ")}
          </p>
        )}
        {trial.minAge && (
          <p className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5" />
            Ages {trial.minAge}–{trial.maxAge ?? "no max"} · {trial.sex ?? "All sexes"}
          </p>
        )}
      </div>

      {/* Criteria */}
      {!criteria ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading criteria…
        </div>
      ) : (
        <div className="space-y-4">
          {inclusions.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Inclusion Criteria ({inclusions.length})
              </p>
              <div className="space-y-1.5">
                {inclusions.map((c) => (
                  <div key={c._id} className="flex gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-foreground leading-snug">{c.rawText}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {exclusions.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Exclusion Criteria ({exclusions.length})
              </p>
              <div className="space-y-1.5">
                {exclusions.map((c) => (
                  <div key={c._id} className="flex gap-2 text-sm">
                    <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <span className="text-foreground leading-snug">{c.rawText}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {trial.nctId && (
        <a
          href={`https://clinicaltrials.gov/study/${trial.nctId}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
          View on ClinicalTrials.gov
        </a>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="rounded-full bg-secondary p-4 mb-3">
        <FlaskConical className="h-8 w-8 text-muted-foreground/50" />
      </div>
      <p className="font-medium text-foreground">No trials yet</p>
      <p className="text-sm text-muted-foreground mt-1">
        Import from ClinicalTrials.gov or load demo data from Dashboard
      </p>
    </div>
  );
}
