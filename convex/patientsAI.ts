"use node";

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import Groq from "groq-sdk";
import { Id } from "./_generated/dataModel";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ExtractedPatient {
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

// ─── parsePatientsFromText (public action, Groq) ─────────────────────────────

export const parsePatientsFromText = action({
  args: {
    text: v.string(),
    pageCount: v.number(),
  },
  returns: v.array(
    v.object({
      patientCode: v.string(),
      demographics: v.object({
        age: v.number(),
        sex: v.string(),
        ethnicity: v.optional(v.string()),
      }),
      conditions: v.array(
        v.object({ code: v.string(), name: v.string(), status: v.string() })
      ),
      medications: v.array(
        v.object({
          name: v.string(),
          dosage: v.optional(v.string()),
          frequency: v.optional(v.string()),
        })
      ),
      labResults: v.array(
        v.object({
          test: v.string(),
          value: v.number(),
          unit: v.string(),
          date: v.optional(v.string()),
          refMin: v.optional(v.number()),
          refMax: v.optional(v.number()),
        })
      ),
      vitalSigns: v.optional(
        v.array(v.object({ type: v.string(), value: v.number(), unit: v.string() }))
      ),
      allergies: v.optional(v.array(v.string())),
      smokingStatus: v.optional(v.string()),
      location: v.object({
        city: v.string(),
        state: v.string(),
        country: v.string(),
        lat: v.optional(v.number()),
        lng: v.optional(v.number()),
      }),
      confidence: v.union(
        v.literal("Complete"),
        v.literal("Partial"),
        v.literal("Sparse")
      ),
    })
  ),
  handler: async (_ctx, args) => {
    const prompt = `You are a clinical data extraction specialist. Extract all patient records from the following medical document text.

For each patient found, extract:
- patientCode: unique identifier (e.g. "PT-001", "PAT-0023", or generate one like "PDF-001" if none found)
- demographics: { age (number), sex ("Male"/"Female"/"Other"), ethnicity (optional string) }
- conditions: array of { code (ICD-like e.g. "E11.9" or short code), name (condition name), status ("active"/"chronic"/"resolved") }
- medications: array of { name, dosage (optional, e.g. "10mg"), frequency (optional, e.g. "twice daily") }
- labResults: array of { test (name), value (numeric), unit (string), date (optional ISO), refMin (optional), refMax (optional) }
- vitalSigns: optional array of { type (e.g. "BMI","SystolicBP"), value (numeric), unit }
- allergies: optional string array
- smokingStatus: optional ("never"/"former"/"current")
- location: { city, state, country (default "US" if not specified), lat (optional), lng (optional) }
- confidence: "Complete" (all key fields present), "Partial" (some missing), "Sparse" (minimal data)

Rules:
- Generate unique patientCodes if not present (PDF-001, PDF-002, etc.)
- Default location to { city: "Unknown", state: "Unknown", country: "US" } if not found
- If age is missing, default to 0 and mark confidence as "Sparse"
- If sex is missing, use "Unknown"
- Return ONLY a valid JSON array. No markdown, no explanation.

Medical Document Text (${args.pageCount} pages):
${args.text.slice(0, 12000)}`;

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    let patients: ExtractedPatient[] = [];

    try {
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 4000,
      });

      const content = response.choices[0]?.message?.content ?? "[]";
      const cleaned = content
        .replace(/```json\n?/gi, "")
        .replace(/```\n?/g, "")
        .trim();
      patients = JSON.parse(cleaned) as ExtractedPatient[];
    } catch (err) {
      console.error("Groq patient extraction error:", err);
      patients = [];
    }

    // Sanitize and normalize each patient
    return patients.map((p, idx) => ({
      patientCode: String(p.patientCode || `PDF-${String(idx + 1).padStart(3, "0")}`),
      demographics: {
        age: typeof p.demographics?.age === "number" ? p.demographics.age : 0,
        sex: String(p.demographics?.sex || "Unknown"),
        ethnicity: p.demographics?.ethnicity ? String(p.demographics.ethnicity) : undefined,
      },
      conditions: Array.isArray(p.conditions)
        ? p.conditions.map((c) => ({
            code: String(c.code || "UNK"),
            name: String(c.name || "Unknown"),
            status: ["active", "chronic", "resolved"].includes(String(c.status))
              ? String(c.status)
              : "active",
          }))
        : [],
      medications: Array.isArray(p.medications)
        ? p.medications.map((m) => ({
            name: String(m.name || "Unknown"),
            dosage: m.dosage ? String(m.dosage) : undefined,
            frequency: m.frequency ? String(m.frequency) : undefined,
          }))
        : [],
      labResults: Array.isArray(p.labResults)
        ? p.labResults
            .filter((l) => typeof l.value === "number" && !isNaN(l.value))
            .map((l) => ({
              test: String(l.test || "Unknown"),
              value: Number(l.value),
              unit: String(l.unit || ""),
              date: l.date ? String(l.date) : undefined,
              refMin: typeof l.refMin === "number" ? l.refMin : undefined,
              refMax: typeof l.refMax === "number" ? l.refMax : undefined,
            }))
        : [],
      vitalSigns:
        Array.isArray(p.vitalSigns) && p.vitalSigns.length > 0
          ? p.vitalSigns
              .filter((vs) => typeof vs.value === "number")
              .map((vs) => ({
                type: String(vs.type || "Unknown"),
                value: Number(vs.value),
                unit: String(vs.unit || ""),
              }))
          : undefined,
      allergies:
        Array.isArray(p.allergies) && p.allergies.length > 0
          ? p.allergies.map(String)
          : undefined,
      smokingStatus: p.smokingStatus ? String(p.smokingStatus) : undefined,
      location: {
        city: String(p.location?.city || "Unknown"),
        state: String(p.location?.state || "Unknown"),
        country: String(p.location?.country || "US"),
        lat: typeof p.location?.lat === "number" ? p.location.lat : undefined,
        lng: typeof p.location?.lng === "number" ? p.location.lng : undefined,
      },
      confidence: (["Complete", "Partial", "Sparse"].includes(p.confidence)
        ? p.confidence
        : "Sparse") as "Complete" | "Partial" | "Sparse",
    }));
  },
});

// ─── bulkImportAndMatch (public action, orchestrator) ─────────────────────────

export const bulkImportAndMatch = action({
  args: {
    patients: v.array(
      v.object({
        patientCode: v.string(),
        demographics: v.object({
          age: v.number(),
          sex: v.string(),
          ethnicity: v.optional(v.string()),
        }),
        conditions: v.array(
          v.object({ code: v.string(), name: v.string(), status: v.string() })
        ),
        medications: v.array(
          v.object({
            name: v.string(),
            dosage: v.optional(v.string()),
            frequency: v.optional(v.string()),
          })
        ),
        labResults: v.array(
          v.object({
            test: v.string(),
            value: v.number(),
            unit: v.string(),
            date: v.optional(v.string()),
            refMin: v.optional(v.number()),
            refMax: v.optional(v.number()),
          })
        ),
        vitalSigns: v.optional(
          v.array(v.object({ type: v.string(), value: v.number(), unit: v.string() }))
        ),
        allergies: v.optional(v.array(v.string())),
        smokingStatus: v.optional(v.string()),
        location: v.object({
          city: v.string(),
          state: v.string(),
          country: v.string(),
          lat: v.optional(v.number()),
          lng: v.optional(v.number()),
        }),
      })
    ),
    maxDistanceKm: v.optional(v.number()),
  },
  returns: v.object({
    jobId: v.id("importJobs"),
    created: v.number(),
    skipped: v.number(),
    matchStats: v.object({
      eligible: v.number(),
      potential: v.number(),
      ineligible: v.number(),
      total: v.number(),
    }),
  }),
  handler: async (ctx, args) => {
    // 1. Create import job
    const jobId: Id<"importJobs"> = await ctx.runMutation(
      internal.importJobs.create,
      {
        type: "pdf_import",
        status: "running",
        total: args.patients.length,
      }
    );

    let created = 0;
    let skipped = 0;
    const patientIds: Id<"patients">[] = [];

    // 2. Create all patients
    for (const p of args.patients) {
      try {
        const id: Id<"patients"> = await ctx.runMutation(
          internal.patients.createInternal,
          p
        );
        patientIds.push(id);
        created++;
      } catch {
        skipped++;
      }
    }

    // 3. Run matching in batches of 5
    let eligible = 0;
    let potential = 0;
    const BATCH_SIZE = 5;

    for (let i = 0; i < patientIds.length; i += BATCH_SIZE) {
      const batch = patientIds.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map((patientId) =>
          ctx.runAction(internal.matching.runMatchForPatientInternal, {
            patientId,
            maxDistanceKm: args.maxDistanceKm,
          })
        )
      );
      for (const r of results) {
        eligible += r.eligible;
        potential += r.potential;
      }
      // Update progress
      await ctx.runMutation(internal.importJobs.update, {
        jobId,
        processed: Math.min(i + BATCH_SIZE, patientIds.length),
      });
    }

    const ineligible = patientIds.length - eligible - potential;

    // 4. Mark complete
    await ctx.runMutation(internal.importJobs.update, {
      jobId,
      status: "completed",
      processed: patientIds.length,
      meta: JSON.stringify({ created, skipped, eligible, potential, ineligible }),
    });

    return {
      jobId,
      created,
      skipped,
      matchStats: {
        eligible,
        potential,
        ineligible: Math.max(0, ineligible),
        total: patientIds.length,
      },
    };
  },
});

// ─── parsePatientsFromCSV (AI-powered, format-agnostic) ────────────────────────

function repairJSON(str: string): string {
  let repaired = str.trim();
  if (!repaired.startsWith("{") && !repaired.startsWith("[")) {
    return '{"patients":[],"columnMapping":[]}';
  }
  if (repaired.startsWith("{") && !repaired.endsWith("}")) {
    const openBraces = (repaired.match(/{/g) || []).length;
    const closeBraces = (repaired.match(/}/g) || []).length;
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;
    repaired += "]".repeat(openBrackets - closeBrackets);
    repaired += "}".repeat(openBraces - closeBraces);
  }
  if (repaired.startsWith("[") && !repaired.endsWith("]")) {
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;
    repaired += "]".repeat(openBrackets - closeBrackets);
  }
  repaired = repaired.replace(/,\s*([}\]])/g, "$1");
  repaired = repaired.replace(/:\s*NaN/g, ": 0");
  return repaired;
}

export const parsePatientsFromCSV = action({
  args: {
    csvText: v.string(),
    rowCount: v.number(),
  },
  returns: v.object({
    patients: v.array(
      v.object({
        patientCode: v.string(),
        demographics: v.object({
          age: v.number(),
          sex: v.string(),
          ethnicity: v.optional(v.string()),
        }),
        conditions: v.array(
          v.object({ code: v.string(), name: v.string(), status: v.string() })
        ),
        medications: v.array(
          v.object({
            name: v.string(),
            dosage: v.optional(v.string()),
            frequency: v.optional(v.string()),
          })
        ),
        labResults: v.array(
          v.object({
            test: v.string(),
            value: v.number(),
            unit: v.string(),
            date: v.optional(v.string()),
            refMin: v.optional(v.number()),
            refMax: v.optional(v.number()),
          })
        ),
        vitalSigns: v.optional(
          v.array(v.object({ type: v.string(), value: v.number(), unit: v.string() }))
        ),
        allergies: v.optional(v.array(v.string())),
        smokingStatus: v.optional(v.string()),
        location: v.object({
          city: v.string(),
          state: v.string(),
          country: v.string(),
          lat: v.optional(v.number()),
          lng: v.optional(v.number()),
        }),
        confidence: v.union(
          v.literal("Complete"),
          v.literal("Partial"),
          v.literal("Sparse")
        ),
      })
    ),
    columnMapping: v.array(
      v.object({
        csvColumn: v.string(),
        mappedField: v.string(),
        description: v.string(),
      })
    ),
  }),
  handler: async (_ctx, args) => {
    const lines = args.csvText.trim().split("\n");
    const headerLine = lines[0];
    const dataLines = lines.slice(1);
    
    const BATCH_SIZE = 15;
    const allPatients: ExtractedPatient[] = [];
    let columnMapping: Array<{ csvColumn: string; mappedField: string; description: string }> = [];
    
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    for (let i = 0; i < dataLines.length; i += BATCH_SIZE) {
      const batchLines = dataLines.slice(i, i + BATCH_SIZE);
      const batchCsv = headerLine + "\n" + batchLines.join("\n");
      const batchNum = Math.floor(i / BATCH_SIZE) + 1;
      const totalBatches = Math.ceil(dataLines.length / BATCH_SIZE);

      const prompt = `Parse CSV batch ${batchNum}/${totalBatches}. Return JSON array of patients.

Each patient: {"p": "PatientID", "a": age, "s": "Male/Female", "c": ["condition1","condition2"], "m": ["med1","med2"], "smoke": "current/former/never"}

CSV headers: ${headerLine.slice(0, 500)}
CSV data (${batchLines.length} rows):
${batchCsv.slice(0, 6000)}

Return ONLY: {"patients":[...]}`;

      try {
        const response = await groq.chat.completions.create({
          model: "openai/gpt-oss-120b",
          messages: [{ role: "user", content: prompt }],
          temperature: 0,
          max_tokens: 3000,
        });

        const content = response.choices[0]?.message?.content ?? '{"patients":[]}';
        let cleaned = content
          .replace(/```json\n?/gi, "")
          .replace(/```\n?/g, "")
          .trim();
        
        cleaned = repairJSON(cleaned);
        const parsed = JSON.parse(cleaned);
        
        if (Array.isArray(parsed.patients)) {
          for (const p of parsed.patients) {
            const conditionList = Array.isArray(p.c) ? p.c : [];
            const medList = Array.isArray(p.m) ? p.m : [];
            allPatients.push({
              patientCode: p.p || `CSV-${allPatients.length + 1}`,
              demographics: {
                age: typeof p.a === "number" ? p.a : 0,
                sex: p.s || "Unknown",
                ethnicity: undefined,
              },
              conditions: conditionList.map((name: string, idx: number) => ({
                code: `COND-${allPatients.length}-${idx}`,
                name: String(name),
                status: "active",
              })),
              medications: medList.map((name: string, idx: number) => ({
                name: String(name),
              })),
              labResults: [],
              smokingStatus: p.smoke,
              location: { city: "Unknown", state: "Unknown", country: "US" },
              confidence: "Partial",
            });
          }
        }
        if (Array.isArray(parsed.columnMapping) && parsed.columnMapping.length > 0) {
          columnMapping = parsed.columnMapping;
        }
      } catch (err) {
        console.error(`Groq CSV batch ${batchNum} error:`, err);
      }
    }

    if (columnMapping.length === 0 && headerLine) {
      const headers = headerLine.split(",").map(h => h.trim());
      columnMapping = headers.slice(0, 10).map(h => ({
        csvColumn: h,
        mappedField: "",
        description: "",
      }));
    }

    const patients = allPatients.map((p, idx) => ({
      patientCode: String(p.patientCode || `CSV-${String(idx + 1).padStart(3, "0")}`),
      demographics: {
        age: typeof p.demographics?.age === "number" ? p.demographics.age : 0,
        sex: String(p.demographics?.sex || "Unknown"),
        ethnicity: p.demographics?.ethnicity ? String(p.demographics.ethnicity) : undefined,
      },
      conditions: Array.isArray(p.conditions)
        ? p.conditions.map((c) => ({
            code: String(c.code || "UNK"),
            name: String(c.name || "Unknown"),
            status: ["active", "chronic", "resolved"].includes(String(c.status))
              ? String(c.status)
              : "active",
          }))
        : [],
      medications: Array.isArray(p.medications)
        ? p.medications.map((m) => ({
            name: String(m.name || "Unknown"),
            dosage: m.dosage ? String(m.dosage) : undefined,
            frequency: m.frequency ? String(m.frequency) : undefined,
          }))
        : [],
      labResults: Array.isArray(p.labResults)
        ? p.labResults
            .filter((l) => typeof l.value === "number" && !isNaN(l.value))
            .map((l) => ({
              test: String(l.test || "Unknown"),
              value: Number(l.value),
              unit: String(l.unit || ""),
              date: l.date ? String(l.date) : undefined,
              refMin: typeof l.refMin === "number" ? l.refMin : undefined,
              refMax: typeof l.refMax === "number" ? l.refMax : undefined,
            }))
        : [],
      vitalSigns:
        Array.isArray(p.vitalSigns) && p.vitalSigns.length > 0
          ? p.vitalSigns
              .filter((vs) => typeof vs.value === "number")
              .map((vs) => ({
                type: String(vs.type || "Unknown"),
                value: Number(vs.value),
                unit: String(vs.unit || ""),
              }))
          : undefined,
      allergies:
        Array.isArray(p.allergies) && p.allergies.length > 0
          ? p.allergies.map(String)
          : undefined,
      smokingStatus: p.smokingStatus ? String(p.smokingStatus) : undefined,
      location: {
        city: String(p.location?.city || "Unknown"),
        state: String(p.location?.state || "Unknown"),
        country: String(p.location?.country || "US"),
        lat: typeof p.location?.lat === "number" ? p.location.lat : undefined,
        lng: typeof p.location?.lng === "number" ? p.location.lng : undefined,
      },
      confidence: (["Complete", "Partial", "Sparse"].includes(p.confidence)
        ? p.confidence
        : "Sparse") as "Complete" | "Partial" | "Sparse",
    }));

    return { patients, columnMapping };
  },
});

// ─── profilePatientFromNotes ──────────────────────────────────────────────────
// Groq extracts a single structured patient from free-text clinical notes.

export const profilePatientFromNotes = action({
  args: { notes: v.string() },
  returns: v.object({
    patientCode: v.string(),
    demographics: v.object({
      age: v.number(),
      sex: v.string(),
      ethnicity: v.optional(v.string()),
    }),
    conditions: v.array(
      v.object({ code: v.string(), name: v.string(), status: v.string() })
    ),
    medications: v.array(
      v.object({
        name: v.string(),
        dosage: v.optional(v.string()),
        frequency: v.optional(v.string()),
      })
    ),
    labResults: v.array(
      v.object({
        test: v.string(),
        value: v.number(),
        unit: v.string(),
        date: v.optional(v.string()),
        refMin: v.optional(v.number()),
        refMax: v.optional(v.number()),
      })
    ),
    vitalSigns: v.optional(
      v.array(v.object({ type: v.string(), value: v.number(), unit: v.string() }))
    ),
    allergies: v.optional(v.array(v.string())),
    smokingStatus: v.optional(v.string()),
    location: v.object({
      city: v.string(),
      state: v.string(),
      country: v.string(),
      lat: v.optional(v.number()),
      lng: v.optional(v.number()),
    }),
    confidence: v.union(
      v.literal("Complete"),
      v.literal("Partial"),
      v.literal("Sparse")
    ),
  }),
  handler: async (_ctx, args) => {
    const prompt = `You are a clinical data extraction specialist. Extract a single patient profile from the following clinical notes.

Extract:
- patientCode: generate a short unique code like "PT-001" if none found
- demographics: { age (number), sex ("Male"/"Female"/"Other"/"Unknown"), ethnicity (optional) }
- conditions: array of { code (ICD-like or short), name, status ("active"/"chronic"/"resolved") }
- medications: array of { name, dosage (optional), frequency (optional) }
- labResults: array of { test, value (numeric), unit, date (optional), refMin (optional), refMax (optional) }
- vitalSigns: optional array of { type, value, unit }
- allergies: optional string array
- smokingStatus: optional ("never"/"former"/"current")
- location: { city, state, country (default "US"), lat (optional), lng (optional) }
- confidence: "Complete" (all key fields), "Partial" (some missing), "Sparse" (minimal data)

Return ONLY a single valid JSON object. No arrays. No markdown. No explanation.

Clinical Notes:
${args.notes.slice(0, 8000)}`;

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    let raw: any = {};

    try {
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content ?? "{}";
      const cleaned = content
        .replace(/```json\n?/gi, "")
        .replace(/```\n?/g, "")
        .trim();
      raw = JSON.parse(cleaned);
    } catch (err) {
      console.error("Groq profiling error:", err);
      raw = {};
    }

    return {
      patientCode: String(raw.patientCode || "PT-NEW"),
      demographics: {
        age: typeof raw.demographics?.age === "number" ? raw.demographics.age : 0,
        sex: String(raw.demographics?.sex || "Unknown"),
        ethnicity: raw.demographics?.ethnicity ? String(raw.demographics.ethnicity) : undefined,
      },
      conditions: Array.isArray(raw.conditions)
        ? raw.conditions.map((c: any) => ({
            code: String(c.code || "UNK"),
            name: String(c.name || "Unknown"),
            status: ["active", "chronic", "resolved"].includes(String(c.status))
              ? String(c.status)
              : "active",
          }))
        : [],
      medications: Array.isArray(raw.medications)
        ? raw.medications.map((m: any) => ({
            name: String(m.name || "Unknown"),
            dosage: m.dosage ? String(m.dosage) : undefined,
            frequency: m.frequency ? String(m.frequency) : undefined,
          }))
        : [],
      labResults: Array.isArray(raw.labResults)
        ? raw.labResults
            .filter((l: any) => typeof l.value === "number" && !isNaN(l.value))
            .map((l: any) => ({
              test: String(l.test || "Unknown"),
              value: Number(l.value),
              unit: String(l.unit || ""),
              date: l.date ? String(l.date) : undefined,
              refMin: typeof l.refMin === "number" ? l.refMin : undefined,
              refMax: typeof l.refMax === "number" ? l.refMax : undefined,
            }))
        : [],
      vitalSigns:
        Array.isArray(raw.vitalSigns) && raw.vitalSigns.length > 0
          ? raw.vitalSigns
              .filter((v: any) => typeof v.value === "number")
              .map((v: any) => ({
                type: String(v.type || "Unknown"),
                value: Number(v.value),
                unit: String(v.unit || ""),
              }))
          : undefined,
      allergies:
        Array.isArray(raw.allergies) && raw.allergies.length > 0
          ? raw.allergies.map(String)
          : undefined,
      smokingStatus: raw.smokingStatus ? String(raw.smokingStatus) : undefined,
      location: {
        city: String(raw.location?.city || "Unknown"),
        state: String(raw.location?.state || "Unknown"),
        country: String(raw.location?.country || "US"),
        lat: typeof raw.location?.lat === "number" ? raw.location.lat : undefined,
        lng: typeof raw.location?.lng === "number" ? raw.location.lng : undefined,
      },
      confidence: (["Complete", "Partial", "Sparse"].includes(raw.confidence)
        ? raw.confidence
        : "Sparse") as "Complete" | "Partial" | "Sparse",
    };
  },
});

// ─── profilePatientsFromNotes (batch) ───────────────────────────────────────────
// Extracts multiple patients from a single block of clinical notes.
// Max 20 patients per call. Handles duplicate detection.

export const profilePatientsFromNotes = action({
  args: { notes: v.string() },
  returns: v.object({
    patients: v.array(
      v.object({
        patientCode: v.string(),
        demographics: v.object({
          age: v.number(),
          sex: v.string(),
          ethnicity: v.optional(v.string()),
        }),
        conditions: v.array(
          v.object({ code: v.string(), name: v.string(), status: v.string() })
        ),
        medications: v.array(
          v.object({
            name: v.string(),
            dosage: v.optional(v.string()),
            frequency: v.optional(v.string()),
          })
        ),
        labResults: v.array(
          v.object({
            test: v.string(),
            value: v.number(),
            unit: v.string(),
            date: v.optional(v.string()),
            refMin: v.optional(v.number()),
            refMax: v.optional(v.number()),
          })
        ),
        vitalSigns: v.optional(
          v.array(v.object({ type: v.string(), value: v.number(), unit: v.string() }))
        ),
        allergies: v.optional(v.array(v.string())),
        smokingStatus: v.optional(v.string()),
        location: v.object({
          city: v.string(),
          state: v.string(),
          country: v.string(),
          lat: v.optional(v.number()),
          lng: v.optional(v.number()),
        }),
        confidence: v.union(
          v.literal("Complete"),
          v.literal("Partial"),
          v.literal("Sparse")
        ),
      })
    ),
    truncated: v.boolean(),
    totalDetected: v.number(),
  }),
  handler: async (_ctx, args) => {
    const MAX_PATIENTS = 20;
    const MAX_CHARS = 16000;
    const truncated = args.notes.length > MAX_CHARS;
    const notesText = args.notes.slice(0, MAX_CHARS);

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const prompt = `You are a clinical data extraction specialist. The following text contains clinical notes for MULTIPLE patients.

Your task:
1. Identify each distinct patient (look for "Patient:", name headers, or separate clinical note blocks)
2. Extract a structured profile for EACH patient
3. Return a JSON array of patient objects

For each patient extract ONLY:
- patientCode: Use NHS number if found (e.g., "242-854-2679"), otherwise generate "PT-XXX"
- demographics: { age (number only), sex ("Male"/"Female"), ethnicity (if stated) }
- conditions: [{ code: short code or "UNK", name, status: "active"/"chronic"/"resolved" }]
- medications: [{ name, dosage?, frequency? }]
- labResults: [{ test, value (number), unit, refMin?, refMax? }] — only numeric values
- allergies: string array or null
- smokingStatus: "never"/"former"/"current" or null
- location: { city, state, country (default "US") }
- confidence: "Complete" (all key fields found), "Partial", or "Sparse"

IMPORTANT:
- Maximum ${MAX_PATIENTS} patients. If more detected, return the first ${MAX_PATIENTS}.
- Each clinical note block is separated by lines of "=" characters
- Focus on extracting ESSENTIAL data only — skip lengthy narratives
- Return ONLY a JSON object: { "patients": [...], "totalDetected": number }

Clinical Notes:
${notesText}`;

    let raw: { patients: any[]; totalDetected?: number } = { patients: [], totalDetected: 0 };

    try {
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        max_tokens: 4000,
      });

      const content = response.choices[0]?.message?.content ?? '{"patients":[]}';
      const cleaned = content
        .replace(/```json\n?/gi, "")
        .replace(/```\n?/g, "")
        .trim();
      raw = JSON.parse(cleaned);
    } catch (err) {
      console.error("Groq multi-patient profiling error:", err);
    }

    const patients = Array.isArray(raw.patients)
      ? raw.patients.slice(0, MAX_PATIENTS).map((p: any, idx: number) => ({
          patientCode: String(p.patientCode || `PT-${String(idx + 1).padStart(3, "0")}`),
          demographics: {
            age: typeof p.demographics?.age === "number" ? p.demographics.age : 0,
            sex: String(p.demographics?.sex || "Unknown"),
            ethnicity: p.demographics?.ethnicity ? String(p.demographics.ethnicity) : undefined,
          },
          conditions: Array.isArray(p.conditions)
            ? p.conditions.map((c: any) => ({
                code: String(c.code || "UNK"),
                name: String(c.name || "Unknown"),
                status: ["active", "chronic", "resolved"].includes(String(c.status))
                  ? String(c.status)
                  : "active",
              }))
            : [],
          medications: Array.isArray(p.medications)
            ? p.medications.map((m: any) => ({
                name: String(m.name || "Unknown"),
                dosage: m.dosage ? String(m.dosage) : undefined,
                frequency: m.frequency ? String(m.frequency) : undefined,
              }))
            : [],
          labResults: Array.isArray(p.labResults)
            ? p.labResults
                .filter((l: any) => typeof l.value === "number" && !isNaN(l.value))
                .map((l: any) => ({
                  test: String(l.test || "Unknown"),
                  value: Number(l.value),
                  unit: String(l.unit || ""),
                  date: l.date ? String(l.date) : undefined,
                  refMin: typeof l.refMin === "number" ? l.refMin : undefined,
                  refMax: typeof l.refMax === "number" ? l.refMax : undefined,
                }))
            : [],
          vitalSigns:
            Array.isArray(p.vitalSigns) && p.vitalSigns.length > 0
              ? p.vitalSigns
                  .filter((v: any) => typeof v.value === "number")
                  .map((v: any) => ({
                    type: String(v.type || "Unknown"),
                    value: Number(v.value),
                    unit: String(v.unit || ""),
                  }))
              : undefined,
          allergies:
            Array.isArray(p.allergies) && p.allergies.length > 0
              ? p.allergies.map(String)
              : undefined,
          smokingStatus: p.smokingStatus ? String(p.smokingStatus) : undefined,
          location: {
            city: String(p.location?.city || "Unknown"),
            state: String(p.location?.state || "Unknown"),
            country: String(p.location?.country || "US"),
            lat: typeof p.location?.lat === "number" ? p.location.lat : undefined,
            lng: typeof p.location?.lng === "number" ? p.location.lng : undefined,
          },
          confidence: (["Complete", "Partial", "Sparse"].includes(p.confidence)
            ? p.confidence
            : "Sparse") as "Complete" | "Partial" | "Sparse",
        }))
      : [];

    return {
      patients,
      truncated,
      totalDetected: typeof raw.totalDetected === "number" ? raw.totalDetected : patients.length,
    };
  },
});


