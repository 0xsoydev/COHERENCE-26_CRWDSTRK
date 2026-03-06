"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Upload,
  Search,
  ChevronRight,
  Loader2,
  FlaskConical,
  X,
  MapPin,
  TestTube,
  Pill,
  Activity,
} from "lucide-react";
import Link from "next/link";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";

type Patient = {
  _id: Id<"patients">;
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string }>;
  labResults: Array<{ test: string; value: number; unit: string }>;
  location: { city: string; state: string; country: string };
};

const SAMPLE_CSV = `patientCode,age,sex,condition1,medication1,hba1c,city,state
PT-UPLOAD-001,48,Male,Type 2 Diabetes Mellitus,Metformin,8.1,Chicago,IL
PT-UPLOAD-002,35,Female,Rheumatoid Arthritis,Methotrexate,,Seattle,WA`;

export default function PatientsPage() {
  const patients = useQuery(api.patients.listAll);
  const createPatient = useAction(api.patients.bulkCreate);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<Patient | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered =
    patients?.filter(
      (p) =>
        p.patientCode.toLowerCase().includes(search.toLowerCase()) ||
        p.conditions.some((c) =>
          c.name.toLowerCase().includes(search.toLowerCase())
        ) ||
        p.location.city.toLowerCase().includes(search.toLowerCase())
    ) ?? [];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const text = await file.text();
      const parsed = parsePatientCSV(text);
      if (parsed.length === 0) {
        toast.error("No valid patient records found in file");
        return;
      }
      const result = await createPatient({ patients: parsed });
      toast.success(`Imported ${result.created} patients`);
    } catch (err) {
      toast.error("Import failed: " + String(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-border bg-card px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">
                Patient Registry
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {patients?.length ?? 0} anonymized records
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-secondary transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Import CSV
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={handleFileUpload}
              />
              <Link
                href="/match"
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <FlaskConical className="h-4 w-4" />
                Match Patients
              </Link>
            </div>
          </div>
          {/* Search */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, condition, location…"
              className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Patient List */}
        <div className="flex-1 overflow-y-auto p-6">
          {!patients ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : patients.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-2">
              {filtered.map((patient, i) => (
                <motion.div
                  key={patient._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setSelected(patient as Patient)}
                  className={cn(
                    "flex items-center gap-4 rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm",
                    selected?._id === patient._id
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card hover:border-border/80 hover:bg-secondary/30"
                  )}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold font-display text-sm shrink-0">
                    {patient.patientCode.slice(-3)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground">
                        {patient.patientCode}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {patient.demographics.age}y {patient.demographics.sex}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {patient.conditions
                        .slice(0, 3)
                        .map((c) => c.name)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
                    <span className="flex items-center gap-1">
                      <TestTube className="h-3 w-3" />
                      {patient.labResults.length} labs
                    </span>
                    <span className="flex items-center gap-1">
                      <Pill className="h-3 w-3" />
                      {patient.medications.length} meds
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {patient.location.city}, {patient.location.state}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Patient Detail */}
      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 380, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="border-l border-border bg-card overflow-y-auto shrink-0"
          >
            <PatientDetail
              patient={selected}
              onClose={() => setSelected(null)}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

function PatientDetail({
  patient,
  onClose,
}: {
  patient: Patient;
  onClose: () => void;
}) {
  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display font-bold text-lg text-foreground">
            {patient.patientCode}
          </h2>
          <p className="text-sm text-muted-foreground">
            {patient.demographics.age}y · {patient.demographics.sex}
            {patient.demographics.ethnicity
              ? ` · ${patient.demographics.ethnicity}`
              : ""}
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-1.5 hover:bg-secondary transition-colors"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <MapPin className="h-3.5 w-3.5" />
        {patient.location.city}, {patient.location.state},{" "}
        {patient.location.country}
      </div>

      <Section title="Conditions">
        <div className="space-y-1.5">
          {patient.conditions.map((c) => (
            <div key={c.code} className="flex items-center gap-2">
              <div
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  c.status === "active"
                    ? "bg-red-400"
                    : c.status === "chronic"
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                )}
              />
              <span className="text-sm text-foreground">{c.name}</span>
              <span className="ml-auto text-xs text-muted-foreground capitalize">
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Medications">
        <div className="space-y-1">
          {patient.medications.map((m, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-foreground">{m.name}</span>
              {m.dosage && (
                <span className="text-xs text-muted-foreground">{m.dosage}</span>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Lab Results">
        <div className="space-y-2">
          {patient.labResults.map((l, i) => (
            <LabRow key={i} lab={l} />
          ))}
        </div>
      </Section>

      <Link
        href={`/match?patient=${patient._id}`}
        className="flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <FlaskConical className="h-4 w-4" />
        Find Matching Trials
      </Link>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
        {title}
      </p>
      {children}
    </div>
  );
}

function LabRow({
  lab,
}: {
  lab: { test: string; value: number; unit: string; refMin?: number; refMax?: number };
}) {
  const isAbnormal =
    (lab.refMax !== undefined && lab.value > lab.refMax) ||
    (lab.refMin !== undefined && lab.value < lab.refMin);
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-foreground">{lab.test}</span>
      <span
        className={cn(
          "text-sm font-medium",
          isAbnormal ? "text-red-500" : "text-foreground"
        )}
      >
        {lab.value} {lab.unit}
      </span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="rounded-full bg-secondary p-4 mb-3">
        <Users className="h-8 w-8 text-muted-foreground/50" />
      </div>
      <p className="font-medium text-foreground">No patients yet</p>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        Upload a CSV file or load the demo dataset from the Dashboard
      </p>
    </div>
  );
}

function parsePatientCSV(csv: string) {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const patients = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => (row[h] = cols[idx] ?? ""));
    if (!row.patientcode && !row["patient code"]) continue;
    patients.push({
      patientCode: row.patientcode || row["patient code"] || `PT-${i}`,
      demographics: {
        age: parseInt(row.age) || 40,
        sex: row.sex || "Unknown",
        ethnicity: row.ethnicity || undefined,
      },
      conditions: row.condition1
        ? [{ code: "X00", name: row.condition1, status: "active" }]
        : [],
      medications: row.medication1
        ? [{ name: row.medication1 }]
        : [],
      labResults: row.hba1c
        ? [{ test: "HbA1c", value: parseFloat(row.hba1c), unit: "%" }]
        : [],
      smokingStatus: row.smoking || undefined,
      location: {
        city: row.city || "Unknown",
        state: row.state || "Unknown",
        country: row.country || "US",
      },
    });
  }
  return patients;
}
