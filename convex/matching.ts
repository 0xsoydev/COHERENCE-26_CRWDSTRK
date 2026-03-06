import {
  action,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PatientData {
  _id: Id<"patients">;
  patientCode: string;
  demographics: { age: number; sex: string; ethnicity?: string };
  conditions: Array<{ code: string; name: string; status: string }>;
  medications: Array<{ name: string; dosage?: string; frequency?: string }>;
  labResults: Array<{
    test: string;
    value: number;
    unit: string;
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
}

interface CriterionData {
  _id: Id<"criteria">;
  type: "INCLUSION" | "EXCLUSION";
  category: string;
  rawText: string;
  structured?: {
    field: string;
    operator: string;
    value: string | number | number[];
    unit?: string;
  };
  isParsed: boolean;
}

interface TrialData {
  _id: Id<"trials">;
  title: string;
  sponsor: string;
  phase: string;
  status: string;
  conditions: string[];
  intervention: string;
  eligibilityText: string;
  minAge?: number;
  maxAge?: number;
  acceptsHealthyVolunteers?: boolean;
  sex?: string;
  locations: Array<{
    facility: string;
    city: string;
    state: string;
    country: string;
    lat?: number;
    lng?: number;
  }>;
}

interface CriterionResult {
  criteriaId?: Id<"criteria">;
  type: string;
  category: string;
  rawText: string;
  passed: boolean;
  reason: string;
}

// ─── Matching Logic ───────────────────────────────────────────────────────────

function evaluateCriterion(
  patient: PatientData,
  criterion: CriterionData
): CriterionResult {
  const base: CriterionResult = {
    criteriaId: criterion._id,
    type: criterion.type,
    category: criterion.category,
    rawText: criterion.rawText,
    passed: true,
    reason: "Criterion met",
  };

  if (!criterion.isParsed || !criterion.structured) {
    // Attempt heuristic matching on unparsed criteria
    return heuristicMatch(patient, criterion, base);
  }

  const { field, operator, value, unit } = criterion.structured;
  const fieldLower = field.toLowerCase();

  // AGE matching
  if (fieldLower === "age") {
    const age = patient.demographics.age;
    const result = compareNumeric(age, operator, value);
    return {
      ...base,
      passed: result.passed,
      reason: result.passed
        ? `Age ${age} years satisfies requirement`
        : `Age ${age} years does not meet requirement: ${criterion.rawText}`,
    };
  }

  // SEX matching
  if (fieldLower === "sex" || fieldLower === "gender") {
    const patientSex = patient.demographics.sex.toUpperCase();
    const requiredSex = String(value).toUpperCase();
    if (requiredSex === "ALL" || requiredSex === "BOTH") {
      return { ...base, passed: true, reason: "All sexes accepted" };
    }
    const passed =
      patientSex === requiredSex ||
      patientSex.startsWith(requiredSex[0]);
    return {
      ...base,
      passed,
      reason: passed
        ? `Sex ${patient.demographics.sex} meets requirement`
        : `Sex ${patient.demographics.sex} does not match required ${value}`,
    };
  }

  // DIAGNOSIS / CONDITION matching
  if (
    fieldLower === "diagnosis" ||
    fieldLower === "condition" ||
    fieldLower === "disease"
  ) {
    const searchTerm = String(value).toLowerCase();
    const hasCondition = patient.conditions.some(
      (c) =>
        c.name.toLowerCase().includes(searchTerm) ||
        c.code.toLowerCase().includes(searchTerm)
    );
    if (operator === "CONTAINS" || operator === "EQ") {
      return {
        ...base,
        passed: hasCondition,
        reason: hasCondition
          ? `Patient has confirmed condition: ${value}`
          : `Patient does not have required condition: ${value}`,
      };
    }
    if (operator === "NOT_CONTAINS") {
      return {
        ...base,
        passed: !hasCondition,
        reason: !hasCondition
          ? `Patient does not have excluded condition: ${value}`
          : `Patient has excluded condition: ${value}`,
      };
    }
  }

  // MEDICATION matching
  if (fieldLower === "medication" || fieldLower === "drug" || fieldLower === "therapy") {
    const searchTerm = String(value).toLowerCase();
    const hasMed = patient.medications.some((m) =>
      m.name.toLowerCase().includes(searchTerm)
    );
    if (operator === "CONTAINS" || operator === "EQ") {
      return {
        ...base,
        passed: hasMed,
        reason: hasMed
          ? `Patient is on required medication: ${value}`
          : `Patient is not on required medication: ${value}`,
      };
    }
    if (operator === "NOT_CONTAINS") {
      return {
        ...base,
        passed: !hasMed,
        reason: !hasMed
          ? `Patient is not on excluded medication: ${value}`
          : `Patient is on excluded medication: ${value}`,
      };
    }
  }

  // LAB VALUE matching
  if (
    fieldLower.includes("hba1c") ||
    fieldLower.includes("hemoglobin") ||
    fieldLower.includes("creatinine") ||
    fieldLower.includes("glucose") ||
    fieldLower.includes("bmi") ||
    fieldLower.includes("lab") ||
    criterion.category === "LAB"
  ) {
    const labTest = patient.labResults.find((l) => {
      const testLower = l.test.toLowerCase();
      return (
        testLower.includes(fieldLower) ||
        fieldLower.includes(testLower) ||
        testLower.includes(String(value).toLowerCase().split(" ")[0])
      );
    });

    if (!labTest) {
      return {
        ...base,
        passed: true, // Give benefit of doubt when data is missing
        reason: `Lab data for ${field} not available — assumed eligible pending evaluation`,
      };
    }

    const result = compareNumeric(labTest.value, operator, value);
    return {
      ...base,
      passed: result.passed,
      reason: result.passed
        ? `${labTest.test}: ${labTest.value} ${labTest.unit} meets requirement`
        : `${labTest.test}: ${labTest.value} ${labTest.unit} does not meet requirement`,
    };
  }

  // Smoking / lifestyle
  if (fieldLower.includes("smoking") || fieldLower.includes("smoker")) {
    const isSmoker =
      patient.smokingStatus?.toLowerCase().includes("current") ?? false;
    if (operator === "EQ" || operator === "CONTAINS") {
      const requiresSmoker = String(value).toLowerCase().includes("current");
      const passed = requiresSmoker ? isSmoker : !isSmoker;
      return {
        ...base,
        passed,
        reason: passed
          ? `Smoking status matches requirement`
          : `Smoking status (${patient.smokingStatus ?? "unknown"}) does not match requirement: ${value}`,
      };
    }
  }

  // Default: assume passed for unrecognized fields
  return {
    ...base,
    passed: true,
    reason: `Criterion evaluated — assumed eligible`,
  };
}

function heuristicMatch(
  patient: PatientData,
  criterion: CriterionData,
  base: CriterionResult
): CriterionResult {
  const text = criterion.rawText.toLowerCase();

  // Age heuristics
  const ageRange = text.match(/(\d+)\s*[-–to]+\s*(\d+)\s*years?/);
  if (ageRange) {
    const min = parseInt(ageRange[1]);
    const max = parseInt(ageRange[2]);
    const passed = patient.demographics.age >= min && patient.demographics.age <= max;
    return {
      ...base,
      passed: criterion.type === "INCLUSION" ? passed : !passed,
      reason: passed
        ? `Age ${patient.demographics.age} within range ${min}-${max}`
        : `Age ${patient.demographics.age} outside range ${min}-${max}`,
    };
  }

  // Condition heuristics
  const hasMatchingCondition = patient.conditions.some((c) => {
    const condLower = c.name.toLowerCase();
    return (
      text.includes(condLower) ||
      condLower
        .split(" ")
        .some((word) => word.length > 4 && text.includes(word))
    );
  });

  if (hasMatchingCondition) {
    return {
      ...base,
      passed: criterion.type === "INCLUSION",
      reason: `Patient condition matches criterion context`,
    };
  }

  return {
    ...base,
    passed: true,
    reason: "Criterion noted — unable to fully evaluate, assumed eligible",
  };
}

function compareNumeric(
  actual: number,
  operator: string,
  value: string | number | number[]
): { passed: boolean } {
  if (operator === "BETWEEN" && Array.isArray(value)) {
    return { passed: actual >= value[0] && actual <= value[1] };
  }
  const v = typeof value === "number" ? value : parseFloat(String(value));
  if (isNaN(v)) return { passed: true };
  switch (operator) {
    case "EQ": return { passed: actual === v };
    case "GT": return { passed: actual > v };
    case "GTE": return { passed: actual >= v };
    case "LT": return { passed: actual < v };
    case "LTE": return { passed: actual <= v };
    default: return { passed: true };
  }
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateExplanation(
  trial: TrialData,
  results: CriterionResult[],
  status: string
): string {
  const inclusions = results.filter((r) => r.type === "INCLUSION");
  const exclusions = results.filter((r) => r.type === "EXCLUSION");
  const metInclusions = inclusions.filter((r) => r.passed).length;
  const failedExclusions = exclusions.filter((r) => !r.passed).length;

  const statusMsg =
    status === "ELIGIBLE"
      ? "Patient appears ELIGIBLE"
      : status === "POTENTIAL"
      ? "Patient is POTENTIALLY ELIGIBLE"
      : "Patient is INELIGIBLE";

  const parts = [
    `${statusMsg} for "${trial.title}".`,
    `Meets ${metInclusions}/${inclusions.length} inclusion criteria.`,
  ];

  if (failedExclusions > 0) {
    parts.push(`Fails ${failedExclusions} exclusion criteria.`);
  }

  const keyFails = results
    .filter((r) =>
      (r.type === "INCLUSION" && !r.passed) ||
      (r.type === "EXCLUSION" && !r.passed)
    )
    .slice(0, 2)
    .map((r) => r.reason);

  if (keyFails.length > 0) {
    parts.push(`Key issues: ${keyFails.join("; ")}.`);
  }

  return parts.join(" ");
}

// ─── Queries ──────────────────────────────────────────────────────────────────

export const getResultsForPatient = query({
  args: {
    patientId: v.id("patients"),
    status: v.optional(v.string()),
    minScore: v.optional(v.number()),
    maxDistance: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let matches = await ctx.db
      .query("matches")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .collect();

    // Filter by status if provided
    if (args.status && args.status !== "ALL") {
      matches = matches.filter((m) => m.status === args.status);
    }
    // Filter by minimum score
    if (args.minScore !== undefined) {
      matches = matches.filter((m) => m.overallScore >= args.minScore!);
    }
    // Filter by distance
    if (args.maxDistance !== undefined) {
      matches = matches.filter(
        (m) => m.distance === undefined || m.distance <= args.maxDistance!
      );
    }

    // Sort by score descending
    matches.sort((a, b) => b.overallScore - a.overallScore);

    // Fetch trial details for each match
    const enriched = await Promise.all(
      matches.map(async (m) => {
        const trial = await ctx.db.get(m.trialId);
        return { ...m, trial };
      })
    );

    return enriched;
  },
});

export const getMatchDetail = query({
  args: { patientId: v.id("patients"), trialId: v.id("trials") },
  handler: async (ctx, args) => {
    const match = await ctx.db
      .query("matches")
      .withIndex("by_patient_and_trial", (q) =>
        q.eq("patientId", args.patientId).eq("trialId", args.trialId)
      )
      .unique();
    if (!match) return null;
    const trial = await ctx.db.get(match.trialId);
    const patient = await ctx.db.get(match.patientId);
    return { ...match, trial, patient };
  },
});

export const getMatchStats = query({
  args: { patientId: v.id("patients") },
  returns: v.object({
    total: v.number(),
    eligible: v.number(),
    potential: v.number(),
    ineligible: v.number(),
    avgScore: v.number(),
  }),
  handler: async (ctx, args) => {
    const matches = await ctx.db
      .query("matches")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .collect();

    const eligible = matches.filter((m) => m.status === "ELIGIBLE").length;
    const potential = matches.filter((m) => m.status === "POTENTIAL").length;
    const ineligible = matches.filter((m) => m.status === "INELIGIBLE").length;
    const avgScore =
      matches.length > 0
        ? matches.reduce((sum, m) => sum + m.overallScore, 0) / matches.length
        : 0;

    return { total: matches.length, eligible, potential, ineligible, avgScore };
  },
});

export const getOverallStats = query({
  args: {},
  returns: v.object({
    totalMatches: v.number(),
    eligible: v.number(),
    potential: v.number(),
  }),
  handler: async (ctx) => {
    const all = await ctx.db.query("matches").collect();
    return {
      totalMatches: all.length,
      eligible: all.filter((m) => m.status === "ELIGIBLE").length,
      potential: all.filter((m) => m.status === "POTENTIAL").length,
    };
  },
});

// ─── Actions: Core Matching Engine ───────────────────────────────────────────

export const runMatchForPatient = action({
  args: {
    patientId: v.id("patients"),
    maxResults: v.optional(v.number()),
    maxDistanceKm: v.optional(v.number()),
  },
  returns: v.object({ matched: v.number(), eligible: v.number(), potential: v.number() }),
  handler: async (ctx, args) => {
    const maxResults = args.maxResults ?? 50;

    // Fetch patient
    const patient = (await ctx.runQuery(internal.matching.getPatientInternal, {
      patientId: args.patientId,
    })) as PatientData | null;
    if (!patient) throw new Error("Patient not found");

    // Fetch all active trials
    const trials = (await ctx.runQuery(
      internal.matching.getActiveTrials,
      {}
    )) as TrialData[];

    let eligible = 0;
    let potential = 0;

    for (const trial of trials.slice(0, maxResults)) {
      // Fetch criteria for this trial
      const criteria = (await ctx.runQuery(internal.matching.getCriteriaForTrial, {
        trialId: trial._id,
      })) as CriterionData[];

      // Run matching
      const results: CriterionResult[] = [];

      // Quick age check from trial metadata (fast path)
      if (trial.minAge !== undefined && patient.demographics.age < trial.minAge) {
        results.push({
          type: "INCLUSION",
          category: "AGE",
          rawText: `Minimum age: ${trial.minAge} years`,
          passed: false,
          reason: `Patient age ${patient.demographics.age} below minimum ${trial.minAge}`,
        });
      }
      if (trial.maxAge !== undefined && patient.demographics.age > trial.maxAge) {
        results.push({
          type: "INCLUSION",
          category: "AGE",
          rawText: `Maximum age: ${trial.maxAge} years`,
          passed: false,
          reason: `Patient age ${patient.demographics.age} exceeds maximum ${trial.maxAge}`,
        });
      }

      // Sex check
      if (
        trial.sex &&
        trial.sex !== "ALL" &&
        trial.sex !== "All" &&
        trial.sex !== ""
      ) {
        const patSex = patient.demographics.sex.toUpperCase();
        const reqSex = trial.sex.toUpperCase();
        if (reqSex !== "ALL" && !patSex.startsWith(reqSex[0])) {
          results.push({
            type: "INCLUSION",
            category: "OTHER",
            rawText: `Sex eligibility: ${trial.sex}`,
            passed: false,
            reason: `Patient sex ${patient.demographics.sex} does not match ${trial.sex}`,
          });
        }
      }

      // Evaluate parsed criteria
      for (const criterion of criteria) {
        const result = evaluateCriterion(patient, criterion);
        results.push(result);
      }

      // Calculate scores
      const inclusions = results.filter((r) => r.type === "INCLUSION");
      const exclusions = results.filter((r) => r.type === "EXCLUSION");
      const metInclusions = inclusions.filter((r) => r.passed).length;
      const failedExclusions = exclusions.filter((r) => !r.passed).length;

      const inclusionScore =
        inclusions.length > 0 ? (metInclusions / inclusions.length) * 100 : 100;
      const exclusionPenalty = failedExclusions * 25; // Hard penalty per failed exclusion
      const ruleScore = Math.max(0, inclusionScore - exclusionPenalty);

      // Determine status
      let status: "ELIGIBLE" | "POTENTIAL" | "INELIGIBLE";
      if (failedExclusions > 0) {
        status = "INELIGIBLE";
      } else if (ruleScore >= 75) {
        status = "ELIGIBLE";
        eligible++;
      } else if (ruleScore >= 40) {
        status = "POTENTIAL";
        potential++;
      } else {
        status = "INELIGIBLE";
      }

      // Geographic distance
      let distance: number | undefined;
      let nearestSite: string | undefined;
      if (patient.location.lat && patient.location.lng) {
        let minDist = Infinity;
        for (const loc of trial.locations) {
          if (loc.lat && loc.lng) {
            const d = haversineKm(
              patient.location.lat,
              patient.location.lng,
              loc.lat,
              loc.lng
            );
            if (d < minDist) {
              minDist = d;
              nearestSite = `${loc.facility}, ${loc.city}`;
            }
          }
        }
        if (minDist !== Infinity) distance = Math.round(minDist);
      }

      // Filter by distance if specified
      if (
        args.maxDistanceKm !== undefined &&
        distance !== undefined &&
        distance > args.maxDistanceKm
      ) {
        continue;
      }

      const explanation = generateExplanation(trial, results, status);

      // Store/update match
      await ctx.runMutation(internal.matching.upsertMatch, {
        patientId: args.patientId,
        trialId: trial._id,
        overallScore: ruleScore,
        ruleScore,
        status,
        matchedCriteria: results.map((r) => ({
          criteriaId: r.criteriaId,
          type: r.type,
          category: r.category,
          rawText: r.rawText,
          passed: r.passed,
          reason: r.reason,
        })),
        failedRequired: failedExclusions,
        metRequired: metInclusions,
        totalCriteria: results.length,
        missingData: [],
        explanation,
        distance,
        nearestSite,
      });
    }

    return { matched: trials.length, eligible, potential };
  },
});

// ─── Internal helpers ─────────────────────────────────────────────────────────

export const getPatientInternal = internalQuery({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.patientId);
  },
});

export const getActiveTrials = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("trials").order("desc").take(200);
  },
});

export const getCriteriaForTrial = internalQuery({
  args: { trialId: v.id("trials") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("criteria")
      .withIndex("by_trial", (q) => q.eq("trialId", args.trialId))
      .collect();
  },
});

export const upsertMatch = internalMutation({
  args: {
    patientId: v.id("patients"),
    trialId: v.id("trials"),
    overallScore: v.number(),
    ruleScore: v.number(),
    status: v.union(
      v.literal("ELIGIBLE"),
      v.literal("POTENTIAL"),
      v.literal("INELIGIBLE")
    ),
    matchedCriteria: v.array(
      v.object({
        criteriaId: v.optional(v.id("criteria")),
        type: v.string(),
        category: v.string(),
        rawText: v.string(),
        passed: v.boolean(),
        reason: v.string(),
      })
    ),
    failedRequired: v.number(),
    metRequired: v.number(),
    totalCriteria: v.number(),
    missingData: v.array(v.string()),
    explanation: v.string(),
    distance: v.optional(v.number()),
    nearestSite: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("matches")
      .withIndex("by_patient_and_trial", (q) =>
        q.eq("patientId", args.patientId).eq("trialId", args.trialId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, args);
    } else {
      await ctx.db.insert("matches", args);
    }
    return null;
  },
});

export const clearMatchesForPatient = mutation({
  args: { patientId: v.id("patients") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const matches = await ctx.db
      .query("matches")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .collect();
    for (const m of matches) await ctx.db.delete(m._id);
    return null;
  },
});
