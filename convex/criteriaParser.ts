"use node";

import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import Groq from "groq-sdk";

interface ParsedCriterion {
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

export const parseCriteriaForTrial = internalAction({
  args: {
    trialId: v.id("trials"),
    eligibilityText: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const prompt = `You are a clinical trial eligibility criteria parser. Parse the following eligibility criteria text into structured JSON.

For each criterion, identify:
- type: "INCLUSION" or "EXCLUSION"
- category: one of AGE, DIAGNOSIS, LAB, MEDICATION, COMORBIDITY, PROCEDURE, LIFESTYLE, OTHER
- rawText: the original criterion text
- structured: a structured rule (if parseable) with:
  - field: the data field being checked (e.g., "age", "hemoglobin", "diagnosis", "medication")
  - operator: EQ | GT | LT | GTE | LTE | BETWEEN | CONTAINS | NOT_CONTAINS
  - value: the comparison value (string, number, or [min, max] for BETWEEN)
  - unit: unit of measurement if applicable

Return ONLY a valid JSON array of criteria objects. No markdown, no explanation.

Eligibility Text:
${args.eligibilityText}

Example output:
[
  {"type":"INCLUSION","category":"AGE","rawText":"Age 18-65 years","structured":{"field":"age","operator":"BETWEEN","value":[18,65],"unit":"years"},"isParsed":true},
  {"type":"EXCLUSION","category":"DIAGNOSIS","rawText":"Prior diagnosis of hepatic failure","structured":{"field":"diagnosis","operator":"CONTAINS","value":"hepatic failure"},"isParsed":true}
]`;

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    let criteria: ParsedCriterion[] = [];
    try {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 4000,
      });

      const content = response.choices[0]?.message?.content ?? "[]";
      // Strip markdown code blocks if present
      const cleaned = content
        .replace(/```json\n?/gi, "")
        .replace(/```\n?/g, "")
        .trim();
      criteria = JSON.parse(cleaned) as ParsedCriterion[];
    } catch (err) {
      console.error("Groq parse error:", err);
      // Fall back to simple line-by-line parsing
      criteria = fallbackParse(args.eligibilityText);
    }

    // Normalize: Groq sometimes returns `structured` as an array for compound
    // criteria (e.g. "Hemoglobin ≥ 9 AND Platelets ≥ 100"). Expand those into
    // individual criterion entries so each stored record has a single object.
    const expanded: ParsedCriterion[] = [];
    for (const c of criteria) {
      const s = c.structured as any;
      if (Array.isArray(s)) {
        if (s.length === 0) {
          expanded.push({ ...c, structured: undefined, isParsed: false });
        } else {
          for (const item of s) {
            expanded.push({ ...c, structured: item });
          }
        }
      } else {
        expanded.push(c);
      }
    }

    // Store all parsed criteria
    for (const c of expanded) {
      // Sanitize structured.value — Groq may return numeric strings; coerce to number
      let structured = c.structured;
      if (structured) {
        const v = structured.value;
        if (typeof v === "string" && !isNaN(parseFloat(v))) {
          structured = { ...structured, value: parseFloat(v) };
        } else if (
          Array.isArray(v) &&
          v.every((x) => typeof x === "string" && !isNaN(parseFloat(x)))
        ) {
          structured = { ...structured, value: (v as string[]).map(parseFloat) };
        }
      }
      await ctx.runMutation(internal.criteria.storeCriterion, {
        trialId: args.trialId,
        type: c.type ?? "INCLUSION",
        category: c.category ?? "OTHER",
        rawText: c.rawText ?? "",
        structured,
        isParsed: c.isParsed ?? false,
      });
    }

    // Update trial criteria count
    await ctx.runMutation(internal.trials.updateCriteriaCount, {
      trialId: args.trialId,
      count: expanded.length,
    });

    return null;
  },
});

function fallbackParse(text: string): ParsedCriterion[] {
  const lines = text.split("\n").filter((l) => l.trim().length > 2);
  const criteria: ParsedCriterion[] = [];
  let currentType: "INCLUSION" | "EXCLUSION" = "INCLUSION";

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes("inclusion criteria") || lower.includes("inclusion:")) {
      currentType = "INCLUSION";
      continue;
    }
    if (lower.includes("exclusion criteria") || lower.includes("exclusion:")) {
      currentType = "EXCLUSION";
      continue;
    }
    const cleaned = line.replace(/^[\s\-\*\d\.]+/, "").trim();
    if (cleaned.length < 5) continue;

    let category = "OTHER";
    if (/age|\byears\b/i.test(cleaned)) category = "AGE";
    else if (/diagnos|disease|disorder|syndrome|cancer|tumor/i.test(cleaned))
      category = "DIAGNOSIS";
    else if (/lab|hba1c|glucose|creatinine|hemoglobin|level|value/i.test(cleaned))
      category = "LAB";
    else if (/medication|drug|therapy|treatment|taking/i.test(cleaned))
      category = "MEDICATION";
    else if (/smoking|alcohol|bmi|weight|lifestyle/i.test(cleaned))
      category = "LIFESTYLE";

    criteria.push({
      type: currentType,
      category,
      rawText: cleaned,
      isParsed: false,
    });
  }
  return criteria;
}
