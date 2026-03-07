"use node";

import { internalAction } from "./_generated/server";
import { v } from "convex/values";
import Groq from "groq-sdk";

/**
 * AI-assisted criterion evaluation.
 *
 * Called after the rule-based pass for criteria that could not be evaluated
 * (evalStatus: "DATA_MISSING" | "UNABLE_TO_EVALUATE"). Returns a best-effort
 * eligibility decision for each criterion using the patient's full profile.
 *
 * The caller is responsible for merging results back into the match record
 * and recalculating the score.
 */
export const aiEvaluateCriteria = internalAction({
  args: {
    patientProfile: v.object({
      age: v.number(),
      sex: v.string(),
      conditions: v.array(v.string()),
      medications: v.array(v.string()),
      labResults: v.array(v.string()),
      smokingStatus: v.optional(v.string()),
    }),
    criteria: v.array(
      v.object({
        id: v.string(),
        type: v.string(), // "INCLUSION" | "EXCLUSION"
        rawText: v.string(),
      })
    ),
  },
  returns: v.array(
    v.object({
      id: v.string(),
      passed: v.boolean(),
      reason: v.string(),
    })
  ),
  handler: async (_ctx, args) => {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const { patientProfile, criteria } = args;

    const patientSummary = [
      `Age: ${patientProfile.age}`,
      `Sex: ${patientProfile.sex}`,
      `Conditions: ${patientProfile.conditions.join(", ") || "None listed"}`,
      `Medications: ${patientProfile.medications.join(", ") || "None listed"}`,
      `Lab results: ${patientProfile.labResults.join(", ") || "None available"}`,
      patientProfile.smokingStatus
        ? `Smoking status: ${patientProfile.smokingStatus}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    const criteriaList = criteria
      .map((c, i) => `[${i}] [${c.type}] ${c.rawText}`)
      .join("\n");

    const prompt = `You are a clinical trial eligibility evaluator. Given a patient profile, determine if each criterion is met.

Patient:
${patientSummary}

Instructions:
- For INCLUSION criteria: passed=true means the patient meets the requirement.
- For EXCLUSION criteria: passed=true means the patient does NOT have the exclusionary condition (i.e., they are not excluded).
- If you cannot determine eligibility from the available data, set passed=false and briefly explain what information is missing.
- Be precise and conservative — do not assume information not provided.

Criteria to evaluate:
${criteriaList}

Respond ONLY with a JSON array — no markdown, no explanation outside the JSON:
[{"id":"0","passed":true,"reason":"..."},{"id":"1","passed":false,"reason":"..."},...]`;

    try {
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
      });

      let raw = response.choices[0]?.message?.content ?? "[]";
      // Strip markdown code fences if present
      raw = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      const parsed: Array<{ id: string; passed: boolean; reason: string }> =
        JSON.parse(raw);

      // Map the 0-based index back to the original criterion ID
      return parsed.map((r) => {
        const idx = parseInt(r.id, 10);
        const originalId = criteria[idx]?.id ?? r.id;
        return {
          id: originalId,
          passed: Boolean(r.passed),
          reason: r.reason ?? "AI evaluated",
        };
      });
    } catch (e) {
      // Fail gracefully — callers proceed with rule-based results
      console.error("aiEvaluateCriteria failed:", e);
      return [];
    }
  },
});
