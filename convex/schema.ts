import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  patients: defineTable({
    patientCode: v.string(),
    demographics: v.object({
      age: v.number(),
      sex: v.string(),
      ethnicity: v.optional(v.string()),
    }),
    conditions: v.array(
      v.object({
        code: v.string(),
        name: v.string(),
        status: v.string(), // active | resolved | chronic
      })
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
      v.array(
        v.object({
          type: v.string(),
          value: v.number(),
          unit: v.string(),
        })
      )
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
    .index("by_patientCode", ["patientCode"]),

  trials: defineTable({
    nctId: v.optional(v.string()),
    title: v.string(),
    sponsor: v.string(),
    phase: v.string(),
    status: v.string(),
    conditions: v.array(v.string()),
    intervention: v.string(),
    interventionType: v.optional(v.string()),
    eligibilityText: v.string(),
    minAge: v.optional(v.number()),
    maxAge: v.optional(v.number()),
    acceptsHealthyVolunteers: v.optional(v.boolean()),
    sex: v.optional(v.string()), // ALL | MALE | FEMALE
    locations: v.array(
      v.object({
        facility: v.string(),
        city: v.string(),
        state: v.string(),
        country: v.string(),
        lat: v.optional(v.number()),
        lng: v.optional(v.number()),
      })
    ),
    startDate: v.optional(v.string()),
    completionDate: v.optional(v.string()),
    criteriaCount: v.optional(v.number()),
    isMockData: v.optional(v.boolean()),
  })
    .index("by_nctId", ["nctId"])
    .index("by_status", ["status"])
    .searchIndex("search_trials", {
      searchField: "title",
      filterFields: ["phase", "status"],
    }),

  criteria: defineTable({
    trialId: v.id("trials"),
    type: v.union(v.literal("INCLUSION"), v.literal("EXCLUSION")),
    category: v.string(), // AGE | DIAGNOSIS | LAB | MEDICATION | COMORBIDITY | PROCEDURE | OTHER
    rawText: v.string(),
    structured: v.optional(
      v.object({
        field: v.string(),
        operator: v.string(), // EQ | GT | LT | GTE | LTE | BETWEEN | CONTAINS | NOT_CONTAINS
        value: v.union(v.string(), v.number(), v.array(v.number())),
        unit: v.optional(v.string()),
      })
    ),
    isParsed: v.boolean(),
  })
    .index("by_trial", ["trialId"])
    .index("by_trial_and_type", ["trialId", "type"]),

  matches: defineTable({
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
  })
    .index("by_patient", ["patientId"])
    .index("by_patient_and_score", ["patientId", "overallScore"])
    .index("by_patient_and_trial", ["patientId", "trialId"]),

  importJobs: defineTable({
    type: v.string(), // trials_import | criteria_parse | bulk_match
    status: v.string(), // pending | running | completed | failed
    total: v.optional(v.number()),
    processed: v.optional(v.number()),
    error: v.optional(v.string()),
    meta: v.optional(v.string()),
  }),
});
