import {
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import { v } from "convex/values";

// ─── Internal mutations / queries for importJobs ──────────────────────────────

export const create = internalMutation({
  args: {
    type: v.string(),
    status: v.string(),
    total: v.optional(v.number()),
  },
  returns: v.id("importJobs"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("importJobs", {
      type: args.type,
      status: args.status,
      total: args.total,
      processed: 0,
    });
  },
});

export const update = internalMutation({
  args: {
    jobId: v.id("importJobs"),
    status: v.optional(v.string()),
    processed: v.optional(v.number()),
    total: v.optional(v.number()),
    error: v.optional(v.string()),
    meta: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { jobId, ...rest } = args;
    const patch = Object.fromEntries(
      Object.entries(rest).filter(([, val]) => val !== undefined)
    );
    await ctx.db.patch(jobId, patch);
    return null;
  },
});

export const getInternal = internalQuery({
  args: { jobId: v.id("importJobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.jobId);
  },
});

// ─── Public query — used by frontend to watch progress reactively ─────────────

export const get = query({
  args: { jobId: v.id("importJobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.jobId);
  },
});
