import {
  action,
  internalAction,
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
  evalStatus: "EVALUATED" | "UNABLE_TO_EVALUATE" | "DATA_MISSING";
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
    evalStatus: "EVALUATED",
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
        passed: false,
        reason: `Lab data for ${field} not available — cannot evaluate`,
        evalStatus: "DATA_MISSING",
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

  // Default: cannot evaluate unrecognized field type
  return {
    ...base,
    passed: false,
    reason: `Cannot evaluate criterion — field type '${field}' not supported`,
    evalStatus: "DATA_MISSING",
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
    passed: false,
    reason: "Cannot evaluate — insufficient patient data to determine eligibility",
    evalStatus: "UNABLE_TO_EVALUATE",
  };
}

// ─── Scoring helper ───────────────────────────────────────────────────────────

function scoreResults(results: CriterionResult[]): {
  ruleScore: number;
  status: "ELIGIBLE" | "POTENTIAL" | "INELIGIBLE";
  metInclusions: number;
  failedExclusions: number;
  assumedCount: number;
} {
  const inclusions = results.filter((r) => r.type === "INCLUSION");
  const exclusions = results.filter((r) => r.type === "EXCLUSION");

  const metInclusions = inclusions.filter((r) => r.passed).length;

  // Only count EVALUATED failures toward exclusion penalty — unevaluated criteria
  // can't definitively exclude a patient
  const failedExclusions = exclusions.filter(
    (r) => !r.passed && r.evalStatus === "EVALUATED"
  ).length;

  const assumedCount = results.filter(
    (r) => r.evalStatus !== "EVALUATED"
  ).length;

  const evaluatedInclusions = inclusions.filter(
    (r) => r.evalStatus === "EVALUATED"
  ).length;
  const metEvaluatedInclusions = inclusions.filter(
    (r) => r.passed && r.evalStatus === "EVALUATED"
  ).length;

  // Score based on evaluated criteria only.
  // When inclusions exist but none are evaluable, use 50 (neutral → POTENTIAL)
  // rather than 0 (which would make every unevaluated trial INELIGIBLE).
  const inclusionScore =
    evaluatedInclusions > 0
      ? (metEvaluatedInclusions / evaluatedInclusions) * 100
      : inclusions.length > 0
      ? 50
      : 100;

  const exclusionPenalty = failedExclusions * 25;
  const ruleScore = Math.max(0, inclusionScore - exclusionPenalty);

  let status: "ELIGIBLE" | "POTENTIAL" | "INELIGIBLE";
  if (failedExclusions > 0) {
    status = "INELIGIBLE";
  } else if (ruleScore >= 75 && assumedCount === 0) {
    // Only ELIGIBLE when everything was actually evaluated
    status = "ELIGIBLE";
  } else if (ruleScore >= 40 || (ruleScore >= 75 && assumedCount > 0)) {
    // Good score with unevaluated criteria → demote to POTENTIAL (needs review)
    status = "POTENTIAL";
  } else {
    status = "INELIGIBLE";
  }

  return { ruleScore, status, metInclusions, failedExclusions, assumedCount };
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
  if (isNaN(v)) return { passed: false };
  switch (operator) {
    case "EQ": return { passed: actual === v };
    case "GT": return { passed: actual > v };
    case "GTE": return { passed: actual >= v };
    case "LT": return { passed: actual < v };
    case "LTE": return { passed: actual <= v };
    default: return { passed: false };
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

// Returns full match details for up to 3 trials, used by the comparison view
export const getCompareMatches = query({
  args: {
    patientId: v.id("patients"),
    trialIds: v.array(v.id("trials")),
  },
  handler: async (ctx, args) => {
    const results = await Promise.all(
      args.trialIds.map(async (trialId) => {
        const match = await ctx.db
          .query("matches")
          .withIndex("by_patient_and_trial", (q) =>
            q.eq("patientId", args.patientId).eq("trialId", trialId)
          )
          .unique();
        if (!match) return null;
        const trial = await ctx.db.get(match.trialId);
        const patient = await ctx.db.get(match.patientId);
        return { ...match, trial, patient };
      })
    );
    return results.filter(Boolean);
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

// ─── Alerts: Recent high-value matches ────────────────────────────────────────

export const getRecentAlerts = query({
  args: { since: v.optional(v.number()), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 30;
    // Pull all matches ordered by creation time descending
    const matches = await ctx.db.query("matches").order("desc").take(200);

    // Filter to ELIGIBLE or POTENTIAL only
    const interesting = matches.filter(
      (m) => m.status === "ELIGIBLE" || m.status === "POTENTIAL"
    );

    // Filter by since timestamp if provided
    const filtered = args.since
      ? interesting.filter((m) => m._creationTime > args.since!)
      : interesting;

    // Enrich with patient code and trial title
    const enriched = await Promise.all(
      filtered.slice(0, limit).map(async (m) => {
        const [patient, trial] = await Promise.all([
          ctx.db.get(m.patientId),
          ctx.db.get(m.trialId),
        ]);
        return {
          _id: m._id,
          _creationTime: m._creationTime,
          patientId: m.patientId,
          trialId: m.trialId,
          status: m.status,
          overallScore: m.overallScore,
          patientCode: patient?.patientCode ?? "Unknown",
          trialTitle: trial?.title ?? "Unknown Trial",
        };
      })
    );

    return enriched;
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

    // Fetch patient ONCE
    const patient = (await ctx.runQuery(internal.matching.getPatientInternal, {
      patientId: args.patientId,
    })) as PatientData | null;
    if (!patient) throw new Error("Patient not found");

    // Fetch all active trials ONCE
    const allTrials = (await ctx.runQuery(
      internal.matching.getActiveTrials,
      {}
    )) as TrialData[];

    // Pre-filter: age / sex / distance hard filters + condition relevance ranking
    const candidateTrials = preFilterTrials(patient, allTrials, maxResults, args.maxDistanceKm);

    // Batch fetch ALL criteria for all candidate trials in ONE query
    const trialIds = candidateTrials.map((t) => t._id);
    const allCriteria = trialIds.length > 0
      ? await ctx.runQuery(internal.matching.getCriteriaForTrials, { trialIds })
      : [];

    // Group criteria by trial ID for O(1) lookup
    const criteriaByTrial = new Map<string, CriterionData[]>();
    for (const c of allCriteria) {
      const tid = (c as any).trialId;
      if (!criteriaByTrial.has(tid)) criteriaByTrial.set(tid, []);
      criteriaByTrial.get(tid)!.push(c as CriterionData);
    }

    // ── Pass 1: Rule-based matching ───────────────────────────────────────────
    interface TrialResult {
      trial: TrialData;
      results: CriterionResult[];
      ruleScore: number;
      distance?: number;
      nearestSite?: string;
    }
    const allTrialResults: TrialResult[] = [];

    for (const trial of candidateTrials) {
      const criteria = criteriaByTrial.get(trial._id) ?? [];
      const matchResult = matchPatientToTrial(patient, trial, criteria);

      if (
        args.maxDistanceKm !== undefined &&
        matchResult.distance !== undefined &&
        matchResult.distance > args.maxDistanceKm
      ) {
        continue;
      }

      allTrialResults.push({
        trial,
        results: matchResult.results,
        ruleScore: matchResult.ruleScore,
        distance: matchResult.distance,
        nearestSite: matchResult.nearestSite,
      });
    }

    // ── Pass 2: AI evaluation for unevaluated criteria (top 10 candidates) ───
    // Sort by preliminary rule score so we AI-evaluate the most promising trials.
    const topCandidateIds = new Set(
      [...allTrialResults]
        .sort((a, b) => b.ruleScore - a.ruleScore)
        .slice(0, 10)
        .map((r) => r.trial._id.toString())
    );

    const toAiEvaluate: Array<{ id: string; type: string; rawText: string }> = [];
    const seenCriteriaIds = new Set<string>();

    for (const tr of allTrialResults) {
      if (!topCandidateIds.has(tr.trial._id.toString())) continue;
      for (const r of tr.results) {
        if (
          r.evalStatus !== "EVALUATED" &&
          r.criteriaId &&
          !seenCriteriaIds.has(r.criteriaId.toString())
        ) {
          toAiEvaluate.push({ id: r.criteriaId.toString(), type: r.type, rawText: r.rawText });
          seenCriteriaIds.add(r.criteriaId.toString());
        }
      }
    }

    const aiMap = new Map<string, { passed: boolean; reason: string }>();
    if (toAiEvaluate.length > 0) {
      try {
        const aiResults = await ctx.runAction(internal.matchingAI.aiEvaluateCriteria, {
          patientProfile: {
            age: patient.demographics.age,
            sex: patient.demographics.sex,
            conditions: patient.conditions.map((c) => c.name),
            medications: patient.medications.map((m) => m.name),
            labResults: patient.labResults.map((l) => `${l.test}: ${l.value} ${l.unit}`),
            smokingStatus: patient.smokingStatus,
          },
          criteria: toAiEvaluate.slice(0, 60),
        });
        for (const r of aiResults) {
          aiMap.set(r.id, { passed: r.passed, reason: r.reason });
        }
      } catch (e) {
        console.error("AI evaluation pass failed, using rule-based results:", e);
      }
    }

    // ── Pass 3: Merge AI results and upsert ──────────────────────────────────
    let eligible = 0;
    let potential = 0;
    let matched = 0;

    for (const tr of allTrialResults) {
      const isTopCandidate = topCandidateIds.has(tr.trial._id.toString());

      // Merge AI evaluations into results for top candidates
      const finalResults: CriterionResult[] =
        isTopCandidate && aiMap.size > 0
          ? tr.results.map((r) => {
              if (r.criteriaId && aiMap.has(r.criteriaId.toString())) {
                const ai = aiMap.get(r.criteriaId.toString())!;
                return {
                  ...r,
                  passed: ai.passed,
                  reason: `[AI] ${ai.reason}`,
                  evalStatus: "EVALUATED" as const,
                };
              }
              return r;
            })
          : tr.results;

      const scored = scoreResults(finalResults);
      const explanation = generateExplanation(tr.trial, finalResults, scored.status);

      matched++;

      await ctx.runMutation(internal.matching.upsertMatch, {
        patientId: args.patientId,
        trialId: tr.trial._id,
        overallScore: scored.ruleScore,
        ruleScore: scored.ruleScore,
        status: scored.status,
        matchedCriteria: finalResults.map((r) => ({
          criteriaId: r.criteriaId,
          type: r.type,
          category: r.category,
          rawText: r.rawText,
          passed: r.passed,
          reason: r.reason,
        })),
        failedRequired: scored.failedExclusions,
        metRequired: scored.metInclusions,
        totalCriteria: finalResults.length,
        assumedCount: scored.assumedCount,
        missingData: [],
        explanation,
        distance: tr.distance,
        nearestSite: tr.nearestSite,
      });

      if (scored.status === "ELIGIBLE") eligible++;
      else if (scored.status === "POTENTIAL") potential++;
    }

    return { matched, eligible, potential };
  },
});

// P1: Pre-filter trials to reduce evaluation count
function preFilterTrials(
  patient: PatientData,
  trials: TrialData[],
  maxResults: number,
  maxDistanceKm?: number
): TrialData[] {
  // Pass 1: apply hard demographic + distance filters
  const passing: TrialData[] = [];

  for (const trial of trials) {
    // Hard age filter
    if (trial.minAge !== undefined && patient.demographics.age < trial.minAge) continue;
    if (trial.maxAge !== undefined && patient.demographics.age > trial.maxAge) continue;

    // Hard sex filter
    if (trial.sex && trial.sex !== "ALL" && trial.sex !== "All" && trial.sex !== "") {
      const patSex = patient.demographics.sex.toUpperCase();
      const reqSex = trial.sex.toUpperCase();
      if (reqSex !== "ALL" && !patSex.startsWith(reqSex[0])) continue;
    }

    // Distance filter if specified
    if (maxDistanceKm !== undefined && patient.location.lat && patient.location.lng) {
      const hasNearbySite = trial.locations.some((loc) => {
        if (!loc.lat || !loc.lng) return true; // Include if location unknown
        const dist = haversineKm(
          patient.location.lat!,
          patient.location.lng!,
          loc.lat,
          loc.lng
        );
        return dist <= maxDistanceKm;
      });
      if (!hasNearbySite) continue;
    }

    passing.push(trial);
  }

  if (passing.length <= maxResults) return passing;

  // Pass 2: rank by condition relevance — patients should see trials relevant
  // to their diagnoses rather than just the most recently added trials.
  const patientTerms = patient.conditions
    .flatMap((c) => c.name.toLowerCase().split(/[\s,\-/]+/))
    .filter((w) => w.length > 3);

  if (patientTerms.length === 0) {
    // No conditions to match against — return first maxResults
    return passing.slice(0, maxResults);
  }

  const scored = passing.map((trial) => {
    const trialText = [
      ...trial.conditions,
      trial.title,
      trial.eligibilityText ?? "",
    ]
      .join(" ")
      .toLowerCase();

    const score = patientTerms.reduce(
      (sum, term) => sum + (trialText.includes(term) ? 1 : 0),
      0
    );
    return { trial, score };
  });

  // Sort descending by relevance score; preserve insertion order for ties
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults).map((s) => s.trial);
}

// Core matching with early termination
function matchPatientToTrial(
  patient: PatientData,
  trial: TrialData,
  criteria: CriterionData[]
): {
  results: CriterionResult[];
  ruleScore: number;
  status: "ELIGIBLE" | "POTENTIAL" | "INELIGIBLE";
  metInclusions: number;
  failedExclusions: number;
  assumedCount: number;
  explanation: string;
  distance?: number;
  nearestSite?: string;
} {
  const results: CriterionResult[] = [];

  // Quick age/sex checks (already filtered but record them)
  if (trial.minAge !== undefined) {
    const passed = patient.demographics.age >= trial.minAge;
    results.push({
      type: "INCLUSION",
      category: "AGE",
      rawText: `Minimum age: ${trial.minAge} years`,
      passed,
      reason: passed
        ? `Age ${patient.demographics.age} meets minimum ${trial.minAge}`
        : `Age ${patient.demographics.age} below minimum ${trial.minAge}`,
      evalStatus: "EVALUATED",
    });
  }
  if (trial.maxAge !== undefined) {
    const passed = patient.demographics.age <= trial.maxAge;
    results.push({
      type: "INCLUSION",
      category: "AGE",
      rawText: `Maximum age: ${trial.maxAge} years`,
      passed,
      reason: passed
        ? `Age ${patient.demographics.age} within maximum ${trial.maxAge}`
        : `Age ${patient.demographics.age} exceeds maximum ${trial.maxAge}`,
      evalStatus: "EVALUATED",
    });
  }

  // Evaluate each criterion with early termination
  for (const criterion of criteria) {
    const result = evaluateCriterion(patient, criterion);
    results.push(result);

    // P1: Early termination on hard exclusion
    if (criterion.type === "EXCLUSION" && !result.passed) {
      // Hit a hard exclusion - can determine INELIGIBLE immediately
      // But still calculate score for transparency
      const remaining = criteria.filter((c) => !results.some((r) => r.criteriaId === c._id));
      for (const c of remaining) {
        results.push({
          criteriaId: c._id,
          type: c.type,
          category: c.category,
          rawText: c.rawText,
          passed: true,
          reason: "Not evaluated - trial already ineligible",
          evalStatus: "UNABLE_TO_EVALUATE",
        });
      }
      break;
    }
  }

  // Calculate scores using shared helper
  const { ruleScore, status, metInclusions, failedExclusions, assumedCount } = scoreResults(results);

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

  const explanation = generateExplanation(trial, results, status);

  return {
    results,
    ruleScore,
    status,
    metInclusions,
    failedExclusions,
    assumedCount,
    explanation,
    distance,
    nearestSite,
  };
}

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

// P0: Batch fetch criteria for multiple trials
export const getCriteriaForTrials = internalQuery({
  args: { trialIds: v.array(v.id("trials")) },
  handler: async (ctx, args) => {
    const allCriteria = [];
    for (const trialId of args.trialIds) {
      const criteria = await ctx.db
        .query("criteria")
        .withIndex("by_trial", (q) => q.eq("trialId", trialId))
        .collect();
      allCriteria.push(...criteria.map(c => ({ ...c, trialId })));
    }
    return allCriteria;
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
    assumedCount: v.optional(v.number()),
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

// Internal action version used by bulkImportAndMatch in patientsAI.ts
export const runMatchForPatientInternal = internalAction({
  args: {
    patientId: v.id("patients"),
    maxResults: v.optional(v.number()),
    maxDistanceKm: v.optional(v.number()),
  },
  returns: v.object({ matched: v.number(), eligible: v.number(), potential: v.number() }),
  handler: async (ctx, args) => {
    const maxResults = args.maxResults ?? 50;

    // Fetch patient ONCE
    const patient = (await ctx.runQuery(internal.matching.getPatientInternal, {
      patientId: args.patientId,
    })) as PatientData | null;
    if (!patient) throw new Error("Patient not found");

    // Fetch all active trials ONCE
    const allTrials = (await ctx.runQuery(
      internal.matching.getActiveTrials,
      {}
    )) as TrialData[];

    // Pre-filter: age / sex / distance hard filters + condition relevance ranking
    const candidateTrials = preFilterTrials(patient, allTrials, maxResults, args.maxDistanceKm);

    // Batch fetch ALL criteria for all candidate trials in ONE query
    const trialIds = candidateTrials.map((t) => t._id);
    const allCriteria = trialIds.length > 0
      ? await ctx.runQuery(internal.matching.getCriteriaForTrials, { trialIds })
      : [];

    // Group criteria by trial ID for O(1) lookup
    const criteriaByTrial = new Map<string, CriterionData[]>();
    for (const c of allCriteria) {
      const tid = (c as any).trialId;
      if (!criteriaByTrial.has(tid)) criteriaByTrial.set(tid, []);
      criteriaByTrial.get(tid)!.push(c as CriterionData);
    }

    // ── Pass 1: Rule-based matching ───────────────────────────────────────────
    interface TrialResult {
      trial: TrialData;
      results: CriterionResult[];
      ruleScore: number;
      distance?: number;
      nearestSite?: string;
    }
    const allTrialResults: TrialResult[] = [];

    for (const trial of candidateTrials) {
      const criteria = criteriaByTrial.get(trial._id) ?? [];
      const matchResult = matchPatientToTrial(patient, trial, criteria);

      if (
        args.maxDistanceKm !== undefined &&
        matchResult.distance !== undefined &&
        matchResult.distance > args.maxDistanceKm
      ) {
        continue;
      }

      allTrialResults.push({
        trial,
        results: matchResult.results,
        ruleScore: matchResult.ruleScore,
        distance: matchResult.distance,
        nearestSite: matchResult.nearestSite,
      });
    }

    // ── Pass 2: AI evaluation for unevaluated criteria (top 10 candidates) ───
    const topCandidateIds = new Set(
      [...allTrialResults]
        .sort((a, b) => b.ruleScore - a.ruleScore)
        .slice(0, 10)
        .map((r) => r.trial._id.toString())
    );

    const toAiEvaluate: Array<{ id: string; type: string; rawText: string }> = [];
    const seenCriteriaIds = new Set<string>();

    for (const tr of allTrialResults) {
      if (!topCandidateIds.has(tr.trial._id.toString())) continue;
      for (const r of tr.results) {
        if (
          r.evalStatus !== "EVALUATED" &&
          r.criteriaId &&
          !seenCriteriaIds.has(r.criteriaId.toString())
        ) {
          toAiEvaluate.push({ id: r.criteriaId.toString(), type: r.type, rawText: r.rawText });
          seenCriteriaIds.add(r.criteriaId.toString());
        }
      }
    }

    const aiMap = new Map<string, { passed: boolean; reason: string }>();
    if (toAiEvaluate.length > 0) {
      try {
        const aiResults = await ctx.runAction(internal.matchingAI.aiEvaluateCriteria, {
          patientProfile: {
            age: patient.demographics.age,
            sex: patient.demographics.sex,
            conditions: patient.conditions.map((c) => c.name),
            medications: patient.medications.map((m) => m.name),
            labResults: patient.labResults.map((l) => `${l.test}: ${l.value} ${l.unit}`),
            smokingStatus: patient.smokingStatus,
          },
          criteria: toAiEvaluate.slice(0, 60),
        });
        for (const r of aiResults) {
          aiMap.set(r.id, { passed: r.passed, reason: r.reason });
        }
      } catch (e) {
        console.error("AI evaluation pass failed, using rule-based results:", e);
      }
    }

    // ── Pass 3: Merge AI results and upsert ──────────────────────────────────
    let eligible = 0;
    let potential = 0;
    let matched = 0;

    for (const tr of allTrialResults) {
      const isTopCandidate = topCandidateIds.has(tr.trial._id.toString());

      const finalResults: CriterionResult[] =
        isTopCandidate && aiMap.size > 0
          ? tr.results.map((r) => {
              if (r.criteriaId && aiMap.has(r.criteriaId.toString())) {
                const ai = aiMap.get(r.criteriaId.toString())!;
                return {
                  ...r,
                  passed: ai.passed,
                  reason: `[AI] ${ai.reason}`,
                  evalStatus: "EVALUATED" as const,
                };
              }
              return r;
            })
          : tr.results;

      const scored = scoreResults(finalResults);
      const explanation = generateExplanation(tr.trial, finalResults, scored.status);

      matched++;

      await ctx.runMutation(internal.matching.upsertMatch, {
        patientId: args.patientId,
        trialId: tr.trial._id,
        overallScore: scored.ruleScore,
        ruleScore: scored.ruleScore,
        status: scored.status,
        matchedCriteria: finalResults.map((r) => ({
          criteriaId: r.criteriaId,
          type: r.type,
          category: r.category,
          rawText: r.rawText,
          passed: r.passed,
          reason: r.reason,
        })),
        failedRequired: scored.failedExclusions,
        metRequired: scored.metInclusions,
        totalCriteria: finalResults.length,
        assumedCount: scored.assumedCount,
        missingData: [],
        explanation,
        distance: tr.distance,
        nearestSite: tr.nearestSite,
      });

      if (scored.status === "ELIGIBLE") eligible++;
      else if (scored.status === "POTENTIAL") potential++;
    }

    return { matched, eligible, potential };
  },
});
