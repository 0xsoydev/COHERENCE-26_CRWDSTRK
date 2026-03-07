import {
  mutation,
  query,
  internalMutation,
  internalQuery,
  action,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { paginationOptsValidator } from "convex/server";

// ─── Queries ──────────────────────────────────────────────────────────────────

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("patients").order("desc").paginate(args.paginationOpts);
  },
});

export const listAll = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("patients"),
      _creationTime: v.number(),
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
  handler: async (ctx) => {
    return await ctx.db.query("patients").order("desc").take(200);
  },
});

export const get = query({
  args: { id: v.id("patients") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByCode = query({
  args: { patientCode: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("patients")
      .withIndex("by_patientCode", (q) => q.eq("patientCode", args.patientCode))
      .unique();
  },
});

export const count = query({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const all = await ctx.db.query("patients").collect();
    return all.length;
  },
});

// ─── Mutations ────────────────────────────────────────────────────────────────

export const create = mutation({
  args: {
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
  },
  returns: v.id("patients"),
  handler: async (ctx, args) => {
    // Check for duplicate patient code
    const existing = await ctx.db
      .query("patients")
      .withIndex("by_patientCode", (q) => q.eq("patientCode", args.patientCode))
      .unique();
    if (existing) {
      return existing._id;
    }
    return await ctx.db.insert("patients", args);
  },
});

export const remove = mutation({
  args: { id: v.id("patients") },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Also delete all matches for this patient
    const matches = await ctx.db
      .query("matches")
      .withIndex("by_patient", (q) => q.eq("patientId", args.id))
      .collect();
    for (const m of matches) {
      await ctx.db.delete(m._id);
    }
    await ctx.db.delete(args.id);
    return null;
  },
});

// ─── Actions ──────────────────────────────────────────────────────────────────

export const bulkCreate = action({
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
  },
  returns: v.object({ created: v.number(), skipped: v.number() }),
  handler: async (ctx, args) => {
    let created = 0;
    let skipped = 0;
    for (const p of args.patients) {
      const id: string = await ctx.runMutation(internal.patients.createInternal, p);
      if (id) created++;
      else skipped++;
    }
    return { created, skipped };
  },
});

export const createInternal = internalMutation({
  args: {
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
  },
  returns: v.id("patients"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("patients")
      .withIndex("by_patientCode", (q) => q.eq("patientCode", args.patientCode))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("patients", args);
  },
});

// ─── Batch create with smart deduplication ──────────────────────────────────────
// - If patientCode exists AND same patient (matching demographics) → update
// - If patientCode exists BUT different patient → generate new unique code

export const batchCreateWithDedup = mutation({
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
  },
  returns: v.object({
    created: v.number(),
    updated: v.number(),
    renamed: v.number(),
    results: v.array(
      v.object({
        originalCode: v.string(),
        finalCode: v.string(),
        action: v.union(v.literal("created"), v.literal("updated"), v.literal("renamed")),
      })
    ),
  }),
  handler: async (ctx, args) => {
    let created = 0;
    let updated = 0;
    let renamed = 0;
    const results: Array<{
      originalCode: string;
      finalCode: string;
      action: "created" | "updated" | "renamed";
    }> = [];

    for (const patient of args.patients) {
      const existing = await ctx.db
        .query("patients")
        .withIndex("by_patientCode", (q) => q.eq("patientCode", patient.patientCode))
        .unique();

      if (!existing) {
        // No duplicate - create new
        await ctx.db.insert("patients", patient);
        created++;
        results.push({ originalCode: patient.patientCode, finalCode: patient.patientCode, action: "created" });
        continue;
      }

      // Check if it's the same patient (matching age and sex)
      const isSamePatient =
        existing.demographics.age === patient.demographics.age &&
        existing.demographics.sex.toLowerCase() === patient.demographics.sex.toLowerCase();

      if (isSamePatient) {
        // Same patient - update with new data
        await ctx.db.patch(existing._id, patient);
        updated++;
        results.push({ originalCode: patient.patientCode, finalCode: patient.patientCode, action: "updated" });
      } else {
        // Different patient with same code - generate new unique code
        let newCode = patient.patientCode;
        let suffix = 2;
        let conflict = true;
        while (conflict) {
          newCode = `${patient.patientCode}-${suffix}`;
          const checkConflict = await ctx.db
            .query("patients")
            .withIndex("by_patientCode", (q) => q.eq("patientCode", newCode))
            .unique();
          if (!checkConflict) conflict = false;
          suffix++;
        }
        await ctx.db.insert("patients", { ...patient, patientCode: newCode });
        renamed++;
        results.push({ originalCode: patient.patientCode, finalCode: newCode, action: "renamed" });
      }
    }

    return { created, updated, renamed, results };
  },
});
