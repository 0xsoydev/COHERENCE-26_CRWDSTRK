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
  FileText,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";
import { CsvImportModal } from "@/components/patients/CsvImportModal";
import { PdfImportModal } from "@/components/patients/PdfImportModal";
import { ClinicalNotesModal } from "@/components/patients/ClinicalNotesModal";

type ImportPatient = {
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string; frequency?: string }>;
  labResults: Array<{ test: string; value: number; unit: string; date?: string; refMin?: number; refMax?: number }>;
  vitalSigns?: Array<{ type: string; value: number; unit: string }>;
  allergies?: string[];
  smokingStatus?: string;
  location: { city: string; state: string; country: string; lat?: number; lng?: number };
  confidence?: "Complete" | "Partial" | "Sparse";
};

type Patient = {
  _id: Id<"patients">;
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string }>;
  labResults: Array<{ test: string; value: number; unit: string }>;
  location: { city: string; state: string; country: string };
};

export default function PatientsPage() {
  const patients = useQuery(api.patients.listAll);
  const createPatients = useAction(api.patients.bulkCreate);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Patient | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [pdfImportOpen, setPdfImportOpen] = useState(false);
  const [clinicalNotesOpen, setClinicalNotesOpen] = useState(false);

  const filtered =
    patients?.filter(
      (p) =>
        p.patientCode.toLowerCase().includes(search.toLowerCase()) ||
        p.conditions.some((c) =>
          c.name.toLowerCase().includes(search.toLowerCase())
        ) ||
        p.location.city.toLowerCase().includes(search.toLowerCase())
    ) ?? [];

  const handleImport = async (parsedPatients: ImportPatient[]) => {
    const patients = parsedPatients.map(({ confidence, ...rest }) => rest);
    return await createPatients({ patients });
  };

  return (
    <div className="flex h-[100dvh]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-border bg-card px-8 py-5 shadow-sm">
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
                onClick={() => setClinicalNotesOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-violet-300 bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700 hover:bg-violet-100 transition-all duration-200 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                AI Profile
              </button>
              <button
                onClick={() => setPdfImportOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 transition-all duration-200 cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                Import PDF
              </button>
              <button
                onClick={() => setImportModalOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-all duration-200 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                Import CSV
              </button>
              <Link
                href="/match"
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <FlaskConical className="h-4 w-4" />
                Match Patients
              </Link>
            </div>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
            <input aria-label="Search patients"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, condition, location..."
              className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!patients ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : patients.length === 0 ? (
            <EmptyState onImport={() => setImportModalOpen(true)} />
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
                    "flex items-center gap-4 rounded-xl border p-4 cursor-pointer transition-all duration-200",
                    selected?._id === patient._id
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card hover:border-primary/20 hover:shadow-sm"
                  )}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary font-bold font-display text-sm shrink-0">
                    {patient.patientCode.slice(-3)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground">
                        {patient.patientCode}
                      </p>
                      <span className="text-xs text-muted-foreground/60">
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
                  <div className="flex items-center gap-3 text-xs text-muted-foreground/50 shrink-0">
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
                  <ChevronRight className="h-4 w-4 text-muted-foreground/20 shrink-0" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 380, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="border-l border-border bg-card overflow-y-auto shrink-0 shadow-xl"
          >
            <PatientDetail
              patient={selected}
              onClose={() => setSelected(null)}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      <CsvImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImport}
      />

      <PdfImportModal
        open={pdfImportOpen}
        onClose={() => setPdfImportOpen(false)}
      />

      <ClinicalNotesModal
        open={clinicalNotesOpen}
        onClose={() => setClinicalNotesOpen(false)}
      />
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
          className="rounded-full p-1.5 hover:bg-secondary transition-colors cursor-pointer"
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
          {patient.conditions.map((c, i) => (
            <div key={`cond-${i}-${c.code}`} className="flex items-center gap-2">
              <div
                className={cn(
                  "h-1.5 w-1.5 rounded-full shrink-0",
                  c.status === "active"
                    ? "bg-red-500"
                    : c.status === "chronic"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                )}
              />
              <span className="text-sm text-foreground">{c.name}</span>
              <span className="ml-auto text-xs text-muted-foreground/50 capitalize">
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
                <span className="text-xs text-muted-foreground/50">{m.dosage}</span>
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
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60 mb-2">
        {title}
      </p>
      <div className="rounded-lg border border-border bg-muted/40 p-3">
        {children}
      </div>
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
      <span className="text-sm text-foreground/80">{lab.test}</span>
      <span
        className={cn(
          "text-sm font-medium",
          isAbnormal ? "text-red-600" : "text-foreground"
        )}
      >
        {lab.value} {lab.unit}
      </span>
    </div>
  );
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="rounded-full bg-secondary border border-border p-4 mb-3">
        <Users className="h-8 w-8 text-muted-foreground/30" />
      </div>
      <p className="font-medium text-foreground">No patients yet</p>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        Import patient data via CSV to get started
      </p>
      <button
        onClick={onImport}
        className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <Upload className="h-4 w-4" />
        Import CSV
      </button>
    </div>
  );
}
