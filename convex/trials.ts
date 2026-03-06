import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";

// ─── Queries ──────────────────────────────────────────────────────────────────

export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    phase: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("trials");
    return await q.order("desc").paginate(args.paginationOpts);
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("trials").order("desc").take(200);
  },
});

export const get = query({
  args: { id: v.id("trials") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const search = query({
  args: { q: v.string(), phase: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.q.trim()) {
      return await ctx.db.query("trials").order("desc").take(50);
    }
    return await ctx.db
      .query("trials")
      .withSearchIndex("search_trials", (q) => {
        let sq = q.search("title", args.q);
        if (args.phase) sq = sq.eq("phase", args.phase);
        return sq;
      })
      .take(50);
  },
});

export const count = query({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const all = await ctx.db.query("trials").collect();
    return all.length;
  },
});

// ─── Mutations ────────────────────────────────────────────────────────────────

export const create = mutation({
  args: {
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
    sex: v.optional(v.string()),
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
    isMockData: v.optional(v.boolean()),
  },
  returns: v.id("trials"),
  handler: async (ctx, args) => {
    if (args.nctId) {
      const existing = await ctx.db
        .query("trials")
        .withIndex("by_nctId", (q) => q.eq("nctId", args.nctId))
        .unique();
      if (existing) return existing._id;
    }
    return await ctx.db.insert("trials", args);
  },
});

export const updateCriteriaCount = internalMutation({
  args: { trialId: v.id("trials"), count: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.trialId, { criteriaCount: args.count });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("trials") },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Delete criteria
    const criteria = await ctx.db
      .query("criteria")
      .withIndex("by_trial", (q) => q.eq("trialId", args.id))
      .collect();
    for (const c of criteria) await ctx.db.delete(c._id);
    // Delete matches
    const matches = await ctx.db.query("matches").collect();
    for (const m of matches) {
      if (m.trialId === args.id) await ctx.db.delete(m._id);
    }
    await ctx.db.delete(args.id);
    return null;
  },
});

export const createInternal = internalMutation({
  args: {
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
    sex: v.optional(v.string()),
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
    isMockData: v.optional(v.boolean()),
  },
  returns: v.id("trials"),
  handler: async (ctx, args) => {
    if (args.nctId) {
      const existing = await ctx.db
        .query("trials")
        .withIndex("by_nctId", (q) => q.eq("nctId", args.nctId))
        .unique();
      if (existing) return existing._id;
    }
    return await ctx.db.insert("trials", args);
  },
});
