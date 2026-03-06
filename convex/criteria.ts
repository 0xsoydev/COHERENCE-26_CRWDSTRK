import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const storeCriterion = internalMutation({
  args: {
    trialId: v.id("trials"),
    type: v.union(v.literal("INCLUSION"), v.literal("EXCLUSION")),
    category: v.string(),
    rawText: v.string(),
    structured: v.optional(
      v.object({
        field: v.string(),
        operator: v.string(),
        value: v.union(v.string(), v.number(), v.array(v.number())),
        unit: v.optional(v.string()),
      })
    ),
    isParsed: v.boolean(),
  },
  returns: v.id("criteria"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("criteria", args);
  },
});

export const getForTrial = query({
  args: { trialId: v.id("trials") },
  returns: v.array(
    v.object({
      _id: v.id("criteria"),
      _creationTime: v.number(),
      trialId: v.id("trials"),
      type: v.union(v.literal("INCLUSION"), v.literal("EXCLUSION")),
      category: v.string(),
      rawText: v.string(),
      structured: v.optional(
        v.object({
          field: v.string(),
          operator: v.string(),
          value: v.union(v.string(), v.number(), v.array(v.number())),
          unit: v.optional(v.string()),
        })
      ),
      isParsed: v.boolean(),
    })
  ),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("criteria")
      .withIndex("by_trial", (q) => q.eq("trialId", args.trialId))
      .collect();
  },
});

export const getForTrialByType = internalQuery({
  args: {
    trialId: v.id("trials"),
    type: v.union(v.literal("INCLUSION"), v.literal("EXCLUSION")),
  },
  returns: v.array(
    v.object({
      _id: v.id("criteria"),
      _creationTime: v.number(),
      trialId: v.id("trials"),
      type: v.union(v.literal("INCLUSION"), v.literal("EXCLUSION")),
      category: v.string(),
      rawText: v.string(),
      structured: v.optional(
        v.object({
          field: v.string(),
          operator: v.string(),
          value: v.union(v.string(), v.number(), v.array(v.number())),
          unit: v.optional(v.string()),
        })
      ),
      isParsed: v.boolean(),
    })
  ),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("criteria")
      .withIndex("by_trial_and_type", (q) =>
        q.eq("trialId", args.trialId).eq("type", args.type)
      )
      .collect();
  },
});

export const deleteForTrial = internalMutation({
  args: { trialId: v.id("trials") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("criteria")
      .withIndex("by_trial", (q) => q.eq("trialId", args.trialId))
      .collect();
    for (const c of existing) {
      await ctx.db.delete(c._id);
    }
    return null;
  },
});
