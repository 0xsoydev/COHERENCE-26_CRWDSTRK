"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// ─── Actions: Import from ClinicalTrials.gov ──────────────────────────────────

const CT_GOV_BASE = "https://clinicaltrials.gov/api/v2/studies";

interface CTGovStudy {
  protocolSection: {
    identificationModule: {
      nctId: string;
      briefTitle: string;
      organization?: { fullName?: string };
    };
    statusModule: {
      overallStatus: string;
      startDateStruct?: { date?: string };
      completionDateStruct?: { date?: string };
    };
    sponsorCollaboratorsModule?: {
      leadSponsor?: { name?: string };
    };
    descriptionModule?: { briefSummary?: string };
    conditionsModule?: { conditions?: string[] };
    designModule?: {
      phases?: string[];
      studyType?: string;
    };
    eligibilityModule?: {
      eligibilityCriteria?: string;
      minimumAge?: string;
      maximumAge?: string;
      sex?: string;
      healthyVolunteers?: boolean;
    };
    armsInterventionsModule?: {
      interventions?: Array<{ interventionType?: string; name?: string }>;
    };
    contactsLocationsModule?: {
      locations?: Array<{
        facility?: string;
        city?: string;
        state?: string;
        country?: string;
        geoPoint?: { lat?: number; lon?: number };
      }>;
    };
  };
}

function parseAge(ageStr?: string): number | undefined {
  if (!ageStr) return undefined;
  const match = ageStr.match(/(\d+)/);
  return match ? parseInt(match[1]) : undefined;
}

export const importFromCTGov = action({
  args: {
    condition: v.string(),
    maxStudies: v.optional(v.number()),
    parseCriteria: v.optional(v.boolean()),
  },
  returns: v.object({ imported: v.number(), skipped: v.number(), errors: v.number() }),
  handler: async (ctx, args) => {
    const maxStudies = args.maxStudies ?? 20;
    const parseCriteria = args.parseCriteria ?? true;

    const params = new URLSearchParams({
      "query.cond": args.condition,
      "filter.overallStatus": "RECRUITING",
      pageSize: String(maxStudies),
      format: "json",
      fields: [
        "NCTId",
        "BriefTitle",
        "OverallStatus",
        "Phase",
        "LeadSponsorName",
        "Condition",
        "InterventionType",
        "InterventionName",
        "EligibilityCriteria",
        "MinimumAge",
        "MaximumAge",
        "Sex",
        "HealthyVolunteers",
        "LocationFacility",
        "LocationCity",
        "LocationState",
        "LocationCountry",
        "LocationGeoPoint",
        "StartDate",
        "CompletionDate",
      ].join(","),
    });

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    try {
      const res = await fetch(`${CT_GOV_BASE}?${params}`);
      if (!res.ok) throw new Error(`CT.gov API error: ${res.status}`);
      const data = (await res.json()) as { studies?: CTGovStudy[] };
      const studies = data.studies ?? [];

      for (const study of studies) {
        try {
          const p = study.protocolSection;
          const ident = p.identificationModule;
          const status = p.statusModule;
          const conditions = p.conditionsModule?.conditions ?? [];
          const design = p.designModule;
          const eligibility = p.eligibilityModule;
          const interventions = p.armsInterventionsModule?.interventions ?? [];
          const locations = p.contactsLocationsModule?.locations ?? [];
          const sponsor =
            p.sponsorCollaboratorsModule?.leadSponsor?.name ??
            ident.organization?.fullName ??
            "Unknown";

          const phase = (design?.phases ?? ["N/A"])[0] ?? "N/A";
          const intervention =
            interventions
              .map((i) => i.name)
              .filter(Boolean)
              .join(", ") || "Investigational";

          const mappedLocations = locations.slice(0, 5).map((loc) => ({
            facility: loc.facility ?? "Unknown Facility",
            city: loc.city ?? "",
            state: loc.state ?? "",
            country: loc.country ?? "US",
            lat: loc.geoPoint?.lat,
            lng: loc.geoPoint?.lon,
          }));

          const trialId: string = await ctx.runMutation(
            internal.trials.createInternal,
            {
              nctId: ident.nctId,
              title: ident.briefTitle,
              sponsor,
              phase,
              status: status.overallStatus,
              conditions,
              intervention,
              interventionType: interventions[0]?.interventionType,
              eligibilityText: eligibility?.eligibilityCriteria ?? "",
              minAge: parseAge(eligibility?.minimumAge),
              maxAge: parseAge(eligibility?.maximumAge),
              acceptsHealthyVolunteers: eligibility?.healthyVolunteers,
              sex: eligibility?.sex ?? "ALL",
              locations: mappedLocations,
              startDate: status.startDateStruct?.date,
              completionDate: status.completionDateStruct?.date,
              isMockData: false,
            }
          );

          if (
            parseCriteria &&
            eligibility?.eligibilityCriteria &&
            eligibility.eligibilityCriteria.length > 10
          ) {
            await ctx.runAction(internal.criteriaParser.parseCriteriaForTrial, {
              trialId: trialId as any,
              eligibilityText: eligibility.eligibilityCriteria,
            });
          }

          imported++;
        } catch (err) {
          console.error("Error importing study:", err);
          errors++;
        }
      }
    } catch (err) {
      console.error("CT.gov fetch error:", err);
      errors++;
    }

    return { imported, skipped, errors };
  },
});
