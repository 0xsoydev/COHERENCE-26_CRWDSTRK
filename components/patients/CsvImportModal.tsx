"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  X,
  Loader2,
  Download,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SAMPLE_CSV_TEMPLATE } from "@/lib/patientCsvParser";

interface ParsedPatient {
  patientCode: string;
  demographics: {
    age: number;
    sex: string;
    ethnicity?: string;
  };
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

interface ColumnMapping {
  csvColumn: string;
  mappedField: string;
  description: string;
}

interface CsvImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (patients: ParsedPatient[]) => Promise<{ created: number; skipped: number }>;
}

type ImportStep = "upload" | "parsing" | "preview" | "importing";

export function CsvImportModal({ open, onClose, onImport }: CsvImportModalProps) {
  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [parsedPatients, setParsedPatients] = useState<ParsedPatient[]>([]);
  const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
  const [importing, setImporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);

  const parseCSV = useAction(api.patientsAI.parsePatientsFromCSV);

  const resetState = useCallback(() => {
    setStep("upload");
    setFile(null);
    setParsedPatients([]);
    setColumnMappings([]);
    setImporting(false);
    setShowAllRows(false);
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }

    setFile(file);
    setStep("parsing");

    try {
      const text = await file.text();
      const lines = text.trim().split("\n");
      const rowCount = lines.length - 1;

      const result = await parseCSV({ csvText: text, rowCount });

      setParsedPatients(result.patients as ParsedPatient[]);
      setColumnMappings(result.columnMapping);

      if (result.patients.length > 0) {
        setStep("preview");
      } else {
        toast.error("No valid patient records found in file");
        setStep("upload");
      }
    } catch (err) {
      toast.error("Failed to parse CSV: " + String(err));
      setStep("upload");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const handleImport = async () => {
    if (parsedPatients.length === 0) return;

    setStep("importing");
    setImporting(true);

    try {
      const result = await onImport(parsedPatients);
      toast.success(`Successfully imported ${result.created} patients${result.skipped > 0 ? ` (${result.skipped} duplicates skipped)` : ""}`);
      handleClose();
    } catch (err) {
      toast.error("Import failed: " + String(err));
      setStep("preview");
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "patient_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">Import Patients</h2>
              <p className="text-sm text-muted-foreground">
                {step === "upload" && "Upload any CSV file with patient data"}
                {step === "parsing" && "AI is analyzing your data..."}
                {step === "preview" && `Preview ${parsedPatients.length} patients before importing`}
                {step === "importing" && "Importing patients..."}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="rounded-full p-2 hover:bg-secondary transition-colors"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {step === "upload" && (
              <div className="space-y-4">
                {/* Drop Zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-12 text-center transition-colors relative",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/30"
                  )}
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="rounded-full bg-primary/10 p-4">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Drag and drop your CSV file here
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        or click to browse
                      </p>
                    </div>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* AI-powered notice */}
                <div className="rounded-lg border border-violet-200 bg-violet-50 p-4 flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-violet-700">AI-Powered Import</p>
                    <p className="text-sm text-violet-600 mt-0.5">
                      Our AI will automatically detect and map columns from any CSV format.
                      No need to match specific column names — just upload your data.
                    </p>
                  </div>
                </div>

                {/* Template Download */}
                <div className="flex items-center justify-center gap-2 text-sm">
                  <span className="text-muted-foreground">Need a template?</span>
                  <button
                    onClick={downloadTemplate}
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download sample CSV
                  </button>
                </div>
              </div>
            )}

            {step === "parsing" && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <Sparkles className="h-5 w-5 text-violet-500 absolute -top-1 -right-1 animate-pulse" />
                </div>
                <p className="font-medium text-foreground mt-4">Analyzing your CSV...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  AI is detecting columns and extracting patient data
                </p>
              </div>
            )}

            {step === "preview" && (
              <div className="space-y-4">
                {/* Column Mappings */}
                {columnMappings.length > 0 && (
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        AI-Detected Column Mappings
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {columnMappings.filter((m) => m.mappedField).map((m, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-1 rounded bg-primary/10 text-primary border border-primary/20"
                        >
                          {m.csvColumn}
                          <span className="text-muted-foreground ml-1">→ {m.mappedField}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preview Table */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      Preview ({parsedPatients.length} patients)
                    </p>
                    {parsedPatients.length > 5 && (
                      <button
                        onClick={() => setShowAllRows(!showAllRows)}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        {showAllRows ? (
                          <>Show less <ChevronUp className="h-3 w-3" /></>
                        ) : (
                          <>Show all {parsedPatients.length} <ChevronDown className="h-3 w-3" /></>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Code</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Age</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Sex</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Conditions</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Meds</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Labs</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {(showAllRows ? parsedPatients : parsedPatients.slice(0, 5)).map((p, i) => (
                          <tr key={i} className="hover:bg-muted/30">
                            <td className="px-3 py-2 font-medium text-foreground">{p.patientCode}</td>
                            <td className="px-3 py-2 text-muted-foreground">{p.demographics.age}</td>
                            <td className="px-3 py-2 text-muted-foreground">{p.demographics.sex}</td>
                            <td className="px-3 py-2 text-muted-foreground">{p.conditions.length}</td>
                            <td className="px-3 py-2 text-muted-foreground">{p.medications.length}</td>
                            <td className="px-3 py-2 text-muted-foreground">{p.labResults.length}</td>
                            <td className="px-3 py-2">
                              <span className={cn(
                                "text-xs px-2 py-0.5 rounded-full",
                                p.confidence === "Complete"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : p.confidence === "Partial"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-gray-100 text-gray-600"
                              )}>
                                {p.confidence}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* File Info */}
                {file && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>{file.name}</span>
                    <span className="text-muted-foreground/50">({(file.size / 1024).toFixed(1)} KB)</span>
                  </div>
                )}
              </div>
            )}

            {step === "importing" && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="font-medium text-foreground">Importing {parsedPatients.length} patients...</p>
                <p className="text-sm text-muted-foreground mt-1">This may take a moment</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {step === "preview" && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30">
              <button
                onClick={() => setStep("upload")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Choose different file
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
                  disabled={parsedPatients.length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Import {parsedPatients.length} Patients
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
