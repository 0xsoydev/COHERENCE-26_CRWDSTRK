"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Loader2,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  User,
  Users,
  RefreshCw,
  CheckSquare,
  Square,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProfiledPatient {
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string; frequency?: string }>;
  labResults: Array<{ test: string; value: number; unit: string; date?: string; refMin?: number; refMax?: number }>;
  vitalSigns?: Array<{ type: string; value: number; unit: string }>;
  allergies?: string[];
  smokingStatus?: string;
  location: { city: string; state: string; country: string; lat?: number; lng?: number };
  confidence: "Complete" | "Partial" | "Sparse";
}

interface ProfileResult {
  patients: ProfiledPatient[];
  truncated: boolean;
  totalDetected: number;
}

interface ClinicalNotesModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

type Step = "input" | "profiling" | "preview" | "saving";

// ─── Confidence badge ─────────────────────────────────────────────────────────

function ConfidenceBadge({ confidence }: { confidence: ProfiledPatient["confidence"] }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
      confidence === "Complete" && "bg-emerald-100 text-emerald-700",
      confidence === "Partial" && "bg-amber-100 text-amber-700",
      confidence === "Sparse" && "bg-red-100 text-red-700",
    )}>
      {confidence}
    </span>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

const EXAMPLE_NOTES = `Patient: John D., 58-year-old male
Chief Complaint: Poorly controlled type 2 diabetes

History: The patient has had type 2 diabetes (E11.9) for 12 years, currently on metformin 1000mg twice daily and semaglutide 1mg weekly. Also has hypertension (I10) managed with lisinopril 10mg daily. Non-smoker.

Labs (2024-01-15):
- HbA1c: 8.4% (ref: <7.0%)
- Fasting glucose: 182 mg/dL
- Creatinine: 1.1 mg/dL
- eGFR: 68 mL/min/1.73m²
- LDL: 112 mg/dL

BMI: 31.2 kg/m²
BP: 138/86 mmHg

Location: Chicago, IL

============================================================
Patient: Jane S., 45-year-old female
Chief Complaint: Hypothyroidism follow-up

History: Patient has hypothyroidism (E03.9), on levothyroxine 75mcg daily. TSH last checked 6 months ago was 2.1 mIU/L.

Labs:
- TSH: 1.8 mIU/L (ref: 0.4-4.0)
- Free T4: 1.2 ng/dL

Location: New York, NY`;

export function ClinicalNotesModal({ open, onClose, onCreated }: ClinicalNotesModalProps) {
  const profileAction = useAction(api.patientsAI.profilePatientsFromNotes);
  const batchCreate = useMutation(api.patients.batchCreateWithDedup);

  const [step, setStep] = useState<Step>("input");
  const [notes, setNotes] = useState("");
  const [profileResult, setProfileResult] = useState<ProfileResult | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [editCodes, setEditCodes] = useState<Record<number, string>>({});

  const resetState = useCallback(() => {
    setStep("input");
    setNotes("");
    setProfileResult(null);
    setSelectedIndices(new Set());
    setEditCodes({});
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleProfile = async () => {
    if (!notes.trim()) {
      toast.error("Please paste some clinical notes first");
      return;
    }
    setStep("profiling");
    try {
      const result = await profileAction({ notes }) as ProfileResult;
      setProfileResult(result);
      // Select all patients by default
      setSelectedIndices(new Set(result.patients.map((_, i) => i)));
      // Initialize edit codes
      const codes: Record<number, string> = {};
      result.patients.forEach((p, i) => {
        codes[i] = p.patientCode;
      });
      setEditCodes(codes);
      setStep("preview");

      if (result.truncated) {
        toast.warning(`Notes were truncated. Detected ${result.totalDetected} patients, showing first ${result.patients.length}.`);
      } else if (result.patients.length > 1) {
        toast.success(`Detected ${result.patients.length} patients`);
      }
    } catch (err) {
      toast.error("AI profiling failed: " + String(err));
      setStep("input");
    }
  };

  const togglePatient = (idx: number) => {
    const next = new Set(selectedIndices);
    if (next.has(idx)) {
      next.delete(idx);
    } else {
      next.add(idx);
    }
    setSelectedIndices(next);
  };

  const toggleAll = () => {
    if (!profileResult) return;
    if (selectedIndices.size === profileResult.patients.length) {
      setSelectedIndices(new Set());
    } else {
      setSelectedIndices(new Set(profileResult.patients.map((_, i) => i)));
    }
  };

  const handleSave = async () => {
    if (!profileResult || selectedIndices.size === 0) {
      toast.error("No patients selected");
      return;
    }
    setStep("saving");
    try {
      const patientsToSave = profileResult.patients
        .filter((_, i) => selectedIndices.has(i))
        .map((p, idx) => {
          const originalIdx = Array.from(selectedIndices)[idx];
          return {
            ...p,
            patientCode: editCodes[originalIdx] || p.patientCode,
          };
        });

      const result = await batchCreate({ patients: patientsToSave });

      const msg = [];
      if (result.created > 0) msg.push(`${result.created} created`);
      if (result.updated > 0) msg.push(`${result.updated} updated`);
      if (result.renamed > 0) msg.push(`${result.renamed} renamed`);

      toast.success(`Patients saved: ${msg.join(", ")}`);
      onCreated?.();
      handleClose();
    } catch (err) {
      toast.error("Failed to save patients: " + String(err));
      setStep("preview");
    }
  };

  if (!open) return null;

  const patientCount = profileResult?.patients.length ?? 0;
  const selectedCount = selectedIndices.size;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={step === "profiling" || step === "saving" ? undefined : handleClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Patient Profiling
                {patientCount > 1 && (
                  <span className="text-sm font-normal text-muted-foreground">
                    ({patientCount} patients detected)
                  </span>
                )}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {step === "input" && "Paste clinical notes — AI will extract patient profiles"}
                {step === "profiling" && "Analyzing clinical notes with AI..."}
                {step === "preview" && "Review extracted patient profiles before saving"}
                {step === "saving" && "Saving patient records..."}
              </p>
            </div>
            {step !== "profiling" && step !== "saving" && (
              <button
                onClick={handleClose}
                className="rounded-full p-2 hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* ── Input ── */}
            {step === "input" && (
              <div className="space-y-4">
                <div className="relative">
                  <textarea aria-label="Clinical notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Paste clinical notes for one or more patients here...&#10;&#10;Supports multiple patient records — each note block will be detected automatically."
                    rows={14}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none font-mono leading-relaxed"
                  />
                  {!notes && (
                    <button
                      onClick={() => setNotes(EXAMPLE_NOTES)}
                      className="absolute bottom-3 right-3 text-xs text-primary hover:underline"
                    >
                      Load example (multi-patient)
                    </button>
                  )}
                </div>

                <div className="rounded-lg border border-border bg-muted/30 p-3 flex gap-2">
                  <Users className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    <strong>Multi-patient support:</strong> Paste notes for multiple patients at once. Each clinical note block will be detected and extracted separately. Maximum 20 patients per batch.
                  </p>
                </div>
              </div>
            )}

            {/* ── Profiling spinner ── */}
            {step === "profiling" && (
              <div className="flex flex-col items-center justify-center py-16 gap-5">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-foreground">Extracting patient profiles...</p>
                  <p className="text-sm text-muted-foreground mt-1">AI is reading your clinical notes</p>
                </div>
              </div>
            )}

            {/* ── Preview ── */}
            {(step === "preview" || step === "saving") && profileResult && (
              <div className="space-y-4">
                {/* Truncation warning */}
                {profileResult.truncated && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700">
                      Notes were truncated due to size. Detected {profileResult.totalDetected} patients total, showing first {profileResult.patients.length}.
                    </p>
                  </div>
                )}

                {/* Select all / count */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={toggleAll}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {selectedIndices.size === profileResult.patients.length ? (
                      <CheckSquare className="h-4 w-4 text-primary" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                    {selectedIndices.size === profileResult.patients.length ? "Deselect all" : "Select all"}
                  </button>
                  <span className="text-sm text-muted-foreground">
                    {selectedCount} of {patientCount} selected
                  </span>
                </div>

                {/* Patient cards */}
                <div className="space-y-3">
                  {profileResult.patients.map((patient, idx) => {
                    const isSelected = selectedIndices.has(idx);
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={cn(
                          "rounded-xl border p-4 transition-all cursor-pointer",
                          isSelected
                            ? "border-primary/50 bg-primary/5"
                            : "border-border bg-muted/30 opacity-60 hover:opacity-100"
                        )}
                        onClick={() => togglePatient(idx)}
                      >
                        <div className="flex items-start gap-3">
                          {/* Checkbox */}
                          <div className="mt-1 shrink-0">
                            {isSelected ? (
                              <CheckSquare className="h-4 w-4 text-primary" />
                            ) : (
                              <Square className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 space-y-2">
                            {/* Header row */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <ConfidenceBadge confidence={patient.confidence} />
                              <input aria-label="Patient code"
                                type="text"
                                value={editCodes[idx] || patient.patientCode}
                                onChange={(e) => setEditCodes(prev => ({ ...prev, [idx]: e.target.value }))}
                                onClick={(e) => e.stopPropagation()}
                                className="text-sm font-semibold text-foreground bg-background px-2 py-0.5 rounded border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 w-32"
                              />
                              <span className="text-sm text-muted-foreground">
                                {patient.demographics.age}y · {patient.demographics.sex}
                              </span>
                            </div>

                            {/* Conditions */}
                            {patient.conditions.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {patient.conditions.slice(0, 4).map((c, i) => (
                                  <span
                                    key={i}
                                    className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200"
                                  >
                                    {c.name}
                                  </span>
                                ))}
                                {patient.conditions.length > 4 && (
                                  <span className="text-xs text-muted-foreground">
                                    +{patient.conditions.length - 4} more
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Medications */}
                            {patient.medications.length > 0 && (
                              <div className="text-xs text-muted-foreground">
                                <span className="font-medium">Meds:</span>{" "}
                                {patient.medications.slice(0, 3).map(m => m.name).join(", ")}
                                {patient.medications.length > 3 && ` +${patient.medications.length - 3}`}
                              </div>
                            )}

                            {/* Allergies */}
                            {patient.allergies && patient.allergies.length > 0 && (
                              <div className="text-xs text-amber-700">
                                <span className="font-medium">Allergies:</span> {patient.allergies.join(", ")}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {step === "input" && (
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleProfile}
                disabled={!notes.trim()}
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                Extract Profiles
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {step === "preview" && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <button
                onClick={() => setStep("input")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Edit notes
              </button>
              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={selectedCount === 0}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Save {selectedCount} Patient{selectedCount !== 1 ? "s" : ""}
                </button>
              </div>
            </div>
          )}

          {step === "saving" && (
            <div className="flex items-center justify-center gap-2 px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Saving {selectedCount} patients...</span>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
