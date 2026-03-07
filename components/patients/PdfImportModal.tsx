"use client";

import { useState, useCallback, useRef, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Users,
  FlaskConical,
  MapPin,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAction, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";

// ─── PDF.js CDN loading ───────────────────────────────────────────────────────

const PDFJS_VERSION = "3.11.174";
const PDFJS_CDN = `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/legacy/build`;

const loadPdfJs = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).pdfjsLib) {
      resolve((window as any).pdfjsLib);
      return;
    }

    const script = document.createElement("script");
    script.src = `${PDFJS_CDN}/pdf.min.js`;
    script.onload = () => {
      const pdfjsLib = (window as any).pdfjsLib;
      if (pdfjsLib) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
        resolve(pdfjsLib);
      } else {
        reject(new Error("pdfjsLib not loaded"));
      }
    };
    script.onerror = () => reject(new Error("Failed to load PDF.js"));
    document.head.appendChild(script);
  });
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface ExtractedPatient {
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string; frequency?: string }>;
  labResults: Array<{
    test: string;
    value: number;
    unit: string;
    date?: string;
    refMin?: number;
    refMax?: number;
  }>;
  vitalSigns?: Array<{ type: string; value: number; unit: string }>;
  allergies?: string[];
  smokingStatus?: string;
  location: {
    city: string;
    state: string;
    country: string;
    lat?: number;
    lng?: number;
  };
  confidence: "Complete" | "Partial" | "Sparse";
}

type ImportStep =
  | "upload"
  | "extracting"
  | "preview"
  | "configure"
  | "importing"
  | "complete";

interface PdfImportModalProps {
  open: boolean;
  onClose: () => void;
}

// ─── Confidence badge ─────────────────────────────────────────────────────────

function ConfidenceBadge({ confidence }: { confidence: ExtractedPatient["confidence"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        confidence === "Complete" && "bg-emerald-100 text-emerald-700",
        confidence === "Partial" && "bg-amber-100 text-amber-700",
        confidence === "Sparse" && "bg-red-100 text-red-700"
      )}
    >
      {confidence}
    </span>
  );
}

// ─── Live progress hook ───────────────────────────────────────────────────────

function useJobProgress(jobId: Id<"importJobs"> | null) {
  const job = useQuery(
    api.importJobs.get,
    jobId ? { jobId } : "skip"
  );
  return job;
}

// ─── Main modal ───────────────────────────────────────────────────────────────

export function PdfImportModal({ open, onClose }: PdfImportModalProps) {
  const router = useRouter();
  const parsePatientsAction = useAction(api.patientsAI.parsePatientsFromText);
  const bulkImportAndMatch = useAction(api.patientsAI.bulkImportAndMatch);

  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [extractProgress, setExtractProgress] = useState(0);
  const [extractStatus, setExtractStatus] = useState("");
  const [extractedPatients, setExtractedPatients] = useState<ExtractedPatient[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [editOverrides, setEditOverrides] = useState<
    Record<number, { patientCode?: string; age?: number; sex?: string }>
  >({});
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(500);
  const [dragActive, setDragActive] = useState(false);
  const [jobId, setJobId] = useState<Id<"importJobs"> | null>(null);
  const [importResult, setImportResult] = useState<{
    created: number;
    skipped: number;
    matchStats: { eligible: number; potential: number; ineligible: number; total: number };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const job = useJobProgress(jobId);

  const resetState = useCallback(() => {
    setStep("upload");
    setFile(null);
    setExtractProgress(0);
    setExtractStatus("");
    setExtractedPatients([]);
    setSelectedIds(new Set());
    setExpandedRows(new Set());
    setEditOverrides({});
    setMaxDistanceKm(500);
    setJobId(null);
    setImportResult(null);
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  // ─── PDF extraction ───────────────────────────────────────────────────────

  const handleFile = async (f: File) => {
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a PDF file");
      return;
    }
    setFile(f);
    setStep("extracting");
    setExtractProgress(0);
    setExtractStatus("Loading PDF renderer...");

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
        standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/standard_fonts/`,
      }).promise;
      const totalPages = pdf.numPages;

      let fullText = "";
      for (let i = 1; i <= totalPages; i++) {
        setExtractStatus(`Extracting text from page ${i} of ${totalPages}...`);
        setExtractProgress(Math.round(((i - 1) / totalPages) * 60));
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += pageText + "\n";
      }

      setExtractStatus("Analyzing patients with AI...");
      setExtractProgress(70);

      const patients = await parsePatientsAction({
        text: fullText,
        pageCount: totalPages,
      });

      setExtractedPatients(patients as ExtractedPatient[]);
      setSelectedIds(new Set(patients.map((_: any, i: number) => i)));
      setExtractProgress(100);
      setExtractStatus("Done");

      if (patients.length === 0) {
        toast.error("No patient records found in this PDF");
        setStep("upload");
      } else {
        setStep("preview");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to process PDF: " + String(err));
      setStep("upload");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  // ─── Patient selection / editing ─────────────────────────────────────────

  const toggleSelect = (idx: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === extractedPatients.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(extractedPatients.map((_, i) => i)));
    }
  };

  const toggleExpand = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const setEdit = (idx: number, field: "patientCode" | "age" | "sex", value: string) => {
    setEditOverrides((prev) => ({
      ...prev,
      [idx]: {
        ...prev[idx],
        [field]: field === "age" ? (parseInt(value) || 0) : value,
      },
    }));
  };

  const getFinalPatients = (): ExtractedPatient[] => {
    return Array.from(selectedIds)
      .sort((a, b) => a - b)
      .map((idx) => {
        const p = extractedPatients[idx];
        const overrides = editOverrides[idx] ?? {};
        return {
          ...p,
          patientCode: overrides.patientCode ?? p.patientCode,
          demographics: {
            ...p.demographics,
            age: overrides.age ?? p.demographics.age,
            sex: overrides.sex ?? p.demographics.sex,
          },
        };
      });
  };

  // ─── Import ───────────────────────────────────────────────────────────────

  const handleImport = async () => {
    const toImport = getFinalPatients();
    if (toImport.length === 0) return;

    setStep("importing");

    try {
      // Strip confidence field before sending to Convex
      const patientsForImport = toImport.map(({ confidence: _c, ...rest }) => rest);
      const result = await bulkImportAndMatch({
        patients: patientsForImport,
        maxDistanceKm,
      });

      setJobId(result.jobId);
      setImportResult({
        created: result.created,
        skipped: result.skipped,
        matchStats: result.matchStats,
      });
      setStep("complete");
    } catch (err) {
      toast.error("Import failed: " + String(err));
      setStep("configure");
    }
  };

  if (!open) return null;

  const progressPct =
    job && job.total && job.total > 0
      ? Math.round(((job.processed ?? 0) / job.total) * 100)
      : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={step === "importing" ? undefined : handleClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl max-h-[88vh] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                AI Patient Import
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {step === "upload" && "Upload a PDF containing patient records"}
                {step === "extracting" && "Extracting patient data from PDF..."}
                {step === "preview" && `Review ${extractedPatients.length} extracted patients`}
                {step === "configure" && `Configure matching for ${selectedIds.size} patients`}
                {step === "importing" && "Importing and matching patients..."}
                {step === "complete" && "Import complete"}
              </p>
            </div>
            {step !== "importing" && (
              <button
                onClick={handleClose}
                className="rounded-full p-2 hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-1 px-6 py-2.5 bg-muted/30 border-b border-border shrink-0">
            {(["upload", "preview", "configure", "importing", "complete"] as const).map(
              (s, i) => {
                const stepOrder = ["upload", "preview", "configure", "importing", "complete"];
                const effectiveStep = step === "extracting" ? "upload" : step;
                const stepIdx = stepOrder.indexOf(effectiveStep);
                const isActive = s === effectiveStep;
                const isDone = i < stepIdx;
                const labels = ["Upload", "Preview", "Configure", "Import", "Done"];
                return (
                  <div key={s} className="flex items-center gap-1">
                    <div
                      className={cn(
                        "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full transition-colors",
                        isActive && "bg-primary/10 text-primary",
                        isDone && !isActive && "text-emerald-600",
                        !isActive && !isDone && "text-muted-foreground/50"
                      )}
                    >
                      {isDone && !isActive ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <span className={cn(
                          "h-4 w-4 rounded-full flex items-center justify-center text-[10px]",
                          isActive ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
                        )}>{i + 1}</span>
                      )}
                      {labels[i]}
                    </div>
                    {i < 4 && <ChevronRight className="h-3 w-3 text-muted-foreground/30" />}
                  </div>
                );
              }
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* ── Step 1: Upload ── */}
            {(step === "upload") && (
              <div className="space-y-4">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/30"
                  )}
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="rounded-full bg-primary/10 p-4">
                      <FileText className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Drag and drop your PDF here
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        or click to browse — PDF only
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                    What gets extracted
                  </p>
                  <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground">
                    <div>
                      <p className="font-medium text-foreground mb-1">Demographics</p>
                      <p>Patient ID, age, sex, ethnicity</p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground mb-1">Clinical Data</p>
                      <p>Conditions, medications, allergies</p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground mb-1">Lab & Vitals</p>
                      <p>Lab values, vital signs, smoking status</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 2: Extracting ── */}
            {step === "extracting" && (
              <div className="flex flex-col items-center justify-center py-16 gap-6">
                <div className="relative">
                  <Loader2 className="h-14 w-14 animate-spin text-primary" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">{extractProgress}%</span>
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="font-medium text-foreground">{extractStatus}</p>
                  {file && (
                    <p className="text-sm text-muted-foreground">{file.name}</p>
                  )}
                </div>
                <div className="w-64 bg-muted rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${extractProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}

            {/* ── Step 3: Preview ── */}
            {step === "preview" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{selectedIds.size}</span> of {extractedPatients.length} patients selected
                  </p>
                  <button
                    onClick={toggleAll}
                    className="text-xs text-primary hover:underline"
                  >
                    {selectedIds.size === extractedPatients.length ? "Deselect all" : "Select all"}
                  </button>
                </div>

                <div className="rounded-xl border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-3 py-2 w-8">
                          <input
                            type="checkbox"
                            checked={selectedIds.size === extractedPatients.length}
                            onChange={toggleAll}
                            className="rounded"
                          />
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Patient Code</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Age</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Sex</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Conditions</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Confidence</th>
                        <th className="px-3 py-2 w-8" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {extractedPatients.map((p, idx) => (
                        <Fragment key={idx}>
                          <tr
                            className={cn(
                              "transition-colors",
                              selectedIds.has(idx) ? "bg-primary/5" : "hover:bg-muted/30"
                            )}
                          >
                            <td className="px-3 py-2">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(idx)}
                                onChange={() => toggleSelect(idx)}
                                className="rounded"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="text"
                                value={editOverrides[idx]?.patientCode ?? p.patientCode}
                                onChange={(e) => setEdit(idx, "patientCode", e.target.value)}
                                className="w-28 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-foreground focus:border-primary/50 focus:bg-background focus:outline-none"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={editOverrides[idx]?.age ?? p.demographics.age}
                                onChange={(e) => setEdit(idx, "age", e.target.value)}
                                className="w-14 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-foreground focus:border-primary/50 focus:bg-background focus:outline-none"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <select
                                value={editOverrides[idx]?.sex ?? p.demographics.sex}
                                onChange={(e) => setEdit(idx, "sex", e.target.value)}
                                className="rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-foreground focus:border-primary/50 focus:bg-background focus:outline-none"
                              >
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                                <option>Unknown</option>
                              </select>
                            </td>
                            <td className="px-3 py-2 text-muted-foreground text-xs">
                              {p.conditions.slice(0, 2).map((c) => c.name).join(", ")}
                              {p.conditions.length > 2 && ` +${p.conditions.length - 2}`}
                            </td>
                            <td className="px-3 py-2">
                              <ConfidenceBadge confidence={p.confidence} />
                            </td>
                            <td className="px-3 py-2">
                              <button
                                onClick={() => toggleExpand(idx)}
                                className="rounded p-0.5 hover:bg-secondary transition-colors"
                              >
                                {expandedRows.has(idx) ? (
                                  <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                )}
                              </button>
                            </td>
                          </tr>
                          {expandedRows.has(idx) && (
                            <tr key={`${idx}-expand`} className="bg-muted/20">
                              <td colSpan={7} className="px-6 py-3">
                                <div className="grid grid-cols-3 gap-4 text-xs">
                                  <div>
                                    <p className="font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Conditions</p>
                                    <ul className="space-y-1">
                                      {p.conditions.map((c, ci) => (
                                        <li key={ci} className="flex items-center gap-1.5">
                                          <div className={cn(
                                            "h-1.5 w-1.5 rounded-full shrink-0",
                                            c.status === "active" ? "bg-red-400" :
                                            c.status === "chronic" ? "bg-amber-400" : "bg-emerald-400"
                                          )} />
                                          <span className="text-foreground">{c.name}</span>
                                          <span className="text-muted-foreground capitalize ml-auto">{c.status}</span>
                                        </li>
                                      ))}
                                      {p.conditions.length === 0 && <li className="text-muted-foreground">None extracted</li>}
                                    </ul>
                                  </div>
                                  <div>
                                    <p className="font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Medications</p>
                                    <ul className="space-y-1">
                                      {p.medications.map((m, mi) => (
                                        <li key={mi} className="text-foreground">
                                          {m.name}
                                          {m.dosage && <span className="text-muted-foreground ml-1">{m.dosage}</span>}
                                        </li>
                                      ))}
                                      {p.medications.length === 0 && <li className="text-muted-foreground">None extracted</li>}
                                    </ul>
                                  </div>
                                  <div>
                                    <p className="font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Lab Results</p>
                                    <ul className="space-y-1">
                                      {p.labResults.slice(0, 5).map((l, li) => (
                                        <li key={li} className="flex justify-between">
                                          <span className="text-foreground">{l.test}</span>
                                          <span className="text-muted-foreground">{l.value} {l.unit}</span>
                                        </li>
                                      ))}
                                      {p.labResults.length > 5 && (
                                        <li className="text-muted-foreground">+{p.labResults.length - 5} more</li>
                                      )}
                                      {p.labResults.length === 0 && <li className="text-muted-foreground">None extracted</li>}
                                    </ul>
                                  </div>
                                </div>
                                {p.location.city !== "Unknown" && (
                                  <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                    <MapPin className="h-3 w-3" />
                                    {p.location.city}, {p.location.state}, {p.location.country}
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── Step 4: Configure ── */}
            {step === "configure" && (
              <div className="space-y-6 max-w-md mx-auto py-4">
                <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Import Summary
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-primary/10 p-2.5">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{selectedIds.size} patients</p>
                      <p className="text-xs text-muted-foreground">
                        {extractedPatients.filter((p, i) => selectedIds.has(i) && p.confidence === "Complete").length} Complete ·{" "}
                        {extractedPatients.filter((p, i) => selectedIds.has(i) && p.confidence === "Partial").length} Partial ·{" "}
                        {extractedPatients.filter((p, i) => selectedIds.has(i) && p.confidence === "Sparse").length} Sparse
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Maximum trial site distance
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Only include trials with a site within this distance from the patient
                  </p>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={50}
                      max={2000}
                      step={50}
                      value={maxDistanceKm}
                      onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm font-semibold text-foreground w-20 text-right">
                      {maxDistanceKm} km
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>50 km (local)</span>
                    <span>No limit (any)</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 5: Importing ── */}
            {step === "importing" && (
              <div className="flex flex-col items-center justify-center py-16 gap-6">
                <div className="relative">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-muted" />
                    <circle
                      cx="32" cy="32" r="28"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 28}`}
                      strokeDashoffset={`${2 * Math.PI * 28 * (1 - progressPct / 100)}`}
                      className="text-primary transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{progressPct}%</span>
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="font-semibold text-foreground">Importing and matching patients</p>
                  <p className="text-sm text-muted-foreground">
                    {job?.processed ?? 0} of {job?.total ?? selectedIds.size} patients processed
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Running trial matching in parallel...</p>
                </div>
              </div>
            )}

            {/* ── Step 6: Complete ── */}
            {step === "complete" && importResult && (
              <div className="flex flex-col items-center justify-center py-10 gap-6">
                <div className="rounded-full bg-emerald-100 p-4">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>
                <div className="text-center space-y-1">
                  <p className="font-bold text-xl text-foreground">Import Complete</p>
                  <p className="text-sm text-muted-foreground">
                    {importResult.created} patients imported{importResult.skipped > 0 ? `, ${importResult.skipped} duplicates skipped` : ""}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
                    <p className="text-2xl font-bold text-emerald-700">{importResult.matchStats.eligible}</p>
                    <p className="text-xs text-emerald-600 mt-0.5">Eligible</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
                    <p className="text-2xl font-bold text-amber-700">{importResult.matchStats.potential}</p>
                    <p className="text-xs text-amber-600 mt-0.5">Potential</p>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center">
                    <p className="text-2xl font-bold text-red-700">{importResult.matchStats.ineligible}</p>
                    <p className="text-xs text-red-600 mt-0.5">Ineligible</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { handleClose(); router.push("/patients"); }}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <Users className="h-4 w-4" />
                    View Patients
                  </button>
                  <button
                    onClick={() => { handleClose(); router.push("/match"); }}
                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <FlaskConical className="h-4 w-4" />
                    View Match Results
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {step === "preview" && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <button
                onClick={() => setStep("upload")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Choose different file
              </button>
              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setStep("configure")}
                  disabled={selectedIds.size === 0}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  Configure Import
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === "configure" && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <button
                onClick={() => setStep("preview")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to preview
              </button>
              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImport}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Zap className="h-4 w-4" />
                  Import &amp; Match {selectedIds.size} Patients
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
