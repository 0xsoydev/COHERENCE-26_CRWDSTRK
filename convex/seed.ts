"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

const MOCK_PATIENTS = [
  {
    patientCode: "PT-001",
    demographics: { age: 45, sex: "Female", ethnicity: "Hispanic" },
    conditions: [
      { code: "E11", name: "Type 2 Diabetes Mellitus", status: "chronic" },
      { code: "I10", name: "Essential Hypertension", status: "active" },
    ],
    medications: [
      { name: "Metformin", dosage: "1000mg", frequency: "twice daily" },
      { name: "Lisinopril", dosage: "10mg", frequency: "once daily" },
    ],
    labResults: [
      { test: "HbA1c", value: 8.2, unit: "%", refMin: 4.0, refMax: 7.5 },
      { test: "Fasting Glucose", value: 182, unit: "mg/dL", refMin: 70, refMax: 99 },
      { test: "Creatinine", value: 0.9, unit: "mg/dL", refMin: 0.5, refMax: 1.1 },
      { test: "eGFR", value: 78, unit: "mL/min/1.73m²", refMin: 60, refMax: 120 },
      { test: "LDL Cholesterol", value: 142, unit: "mg/dL", refMin: 0, refMax: 100 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 138, unit: "mmHg" },
      { type: "BMI", value: 28.5, unit: "kg/m²" },
    ],
    allergies: ["Penicillin"],
    smokingStatus: "Former smoker",
    location: { city: "Houston", state: "TX", country: "US", lat: 29.7604, lng: -95.3698 },
  },
  {
    patientCode: "PT-002",
    demographics: { age: 62, sex: "Male", ethnicity: "African American" },
    conditions: [
      { code: "C34", name: "Non-Small Cell Lung Cancer", status: "active" },
      { code: "J44", name: "COPD", status: "chronic" },
    ],
    medications: [
      { name: "Carboplatin", dosage: "AUC 5", frequency: "every 3 weeks" },
      { name: "Albuterol", dosage: "90mcg", frequency: "as needed" },
    ],
    labResults: [
      { test: "Hemoglobin", value: 10.8, unit: "g/dL", refMin: 13.5, refMax: 17.5 },
      { test: "Platelet Count", value: 145, unit: "K/µL", refMin: 150, refMax: 400 },
      { test: "Creatinine", value: 1.1, unit: "mg/dL", refMin: 0.7, refMax: 1.3 },
      { test: "ALT", value: 38, unit: "U/L", refMin: 7, refMax: 56 },
      { test: "CEA", value: 12.4, unit: "ng/mL", refMin: 0, refMax: 2.5 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 125, unit: "mmHg" },
      { type: "BMI", value: 24.1, unit: "kg/m²" },
      { type: "ECOG Performance", value: 1, unit: "score" },
    ],
    allergies: [],
    smokingStatus: "Former smoker, quit 5 years ago",
    location: { city: "Baltimore", state: "MD", country: "US", lat: 39.2904, lng: -76.6122 },
  },
  {
    patientCode: "PT-003",
    demographics: { age: 34, sex: "Female", ethnicity: "Caucasian" },
    conditions: [
      { code: "M05", name: "Rheumatoid Arthritis", status: "active" },
      { code: "M81", name: "Osteoporosis", status: "active" },
    ],
    medications: [
      { name: "Methotrexate", dosage: "15mg", frequency: "weekly" },
      { name: "Folic Acid", dosage: "1mg", frequency: "daily" },
    ],
    labResults: [
      { test: "ESR", value: 48, unit: "mm/hr", refMin: 0, refMax: 20 },
      { test: "CRP", value: 2.4, unit: "mg/L", refMin: 0, refMax: 1.0 },
      { test: "RF", value: 87, unit: "IU/mL", refMin: 0, refMax: 14 },
      { test: "Hemoglobin", value: 11.2, unit: "g/dL", refMin: 12.0, refMax: 16.0 },
      { test: "WBC", value: 6.8, unit: "K/µL", refMin: 4.5, refMax: 11.0 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 112, unit: "mmHg" },
      { type: "BMI", value: 22.3, unit: "kg/m²" },
    ],
    allergies: ["Sulfa drugs"],
    smokingStatus: "Never smoked",
    location: { city: "Denver", state: "CO", country: "US", lat: 39.7392, lng: -104.9903 },
  },
  {
    patientCode: "PT-004",
    demographics: { age: 58, sex: "Male", ethnicity: "Asian" },
    conditions: [
      { code: "I25", name: "Coronary Artery Disease", status: "chronic" },
      { code: "E78", name: "Hyperlipidemia", status: "active" },
      { code: "I48", name: "Atrial Fibrillation", status: "active" },
    ],
    medications: [
      { name: "Atorvastatin", dosage: "40mg", frequency: "daily" },
      { name: "Metoprolol", dosage: "50mg", frequency: "twice daily" },
      { name: "Warfarin", dosage: "5mg", frequency: "daily" },
      { name: "Aspirin", dosage: "81mg", frequency: "daily" },
    ],
    labResults: [
      { test: "LDL Cholesterol", value: 88, unit: "mg/dL", refMin: 0, refMax: 100 },
      { test: "INR", value: 2.4, unit: "", refMin: 2.0, refMax: 3.0 },
      { test: "BNP", value: 185, unit: "pg/mL", refMin: 0, refMax: 100 },
      { test: "Creatinine", value: 1.4, unit: "mg/dL", refMin: 0.7, refMax: 1.3 },
      { test: "Troponin I", value: 0.02, unit: "ng/mL", refMin: 0, refMax: 0.04 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 132, unit: "mmHg" },
      { type: "BMI", value: 26.8, unit: "kg/m²" },
      { type: "Heart Rate", value: 72, unit: "bpm" },
    ],
    allergies: ["Amiodarone"],
    smokingStatus: "Former smoker",
    location: { city: "San Francisco", state: "CA", country: "US", lat: 37.7749, lng: -122.4194 },
  },
  {
    patientCode: "PT-005",
    demographics: { age: 29, sex: "Female", ethnicity: "Caucasian" },
    conditions: [
      { code: "G35", name: "Multiple Sclerosis", status: "active" },
      { code: "F32", name: "Major Depressive Disorder", status: "active" },
    ],
    medications: [
      { name: "Interferon beta-1a", dosage: "30mcg", frequency: "weekly" },
      { name: "Sertraline", dosage: "100mg", frequency: "daily" },
    ],
    labResults: [
      { test: "WBC", value: 5.2, unit: "K/µL", refMin: 4.5, refMax: 11.0 },
      { test: "Lymphocytes", value: 1.8, unit: "K/µL", refMin: 1.0, refMax: 4.8 },
      { test: "Vitamin D", value: 18, unit: "ng/mL", refMin: 30, refMax: 100 },
      { test: "MRI Lesion Count", value: 4, unit: "lesions", refMin: 0, refMax: 0 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 108, unit: "mmHg" },
      { type: "BMI", value: 21.4, unit: "kg/m²" },
      { type: "EDSS Score", value: 2.0, unit: "score" },
    ],
    allergies: [],
    smokingStatus: "Never smoked",
    location: { city: "Boston", state: "MA", country: "US", lat: 42.3601, lng: -71.0589 },
  },
  {
    patientCode: "PT-006",
    demographics: { age: 71, sex: "Male", ethnicity: "Caucasian" },
    conditions: [
      { code: "C61", name: "Prostate Cancer", status: "active" },
      { code: "N40", name: "Benign Prostatic Hyperplasia", status: "chronic" },
      { code: "E11", name: "Type 2 Diabetes Mellitus", status: "chronic" },
    ],
    medications: [
      { name: "Enzalutamide", dosage: "160mg", frequency: "daily" },
      { name: "Leuprolide", dosage: "22.5mg", frequency: "every 3 months" },
      { name: "Metformin", dosage: "500mg", frequency: "twice daily" },
    ],
    labResults: [
      { test: "PSA", value: 12.8, unit: "ng/mL", refMin: 0, refMax: 4.0 },
      { test: "Testosterone", value: 18, unit: "ng/dL", refMin: 300, refMax: 1000 },
      { test: "HbA1c", value: 7.1, unit: "%", refMin: 4.0, refMax: 7.5 },
      { test: "Creatinine", value: 1.2, unit: "mg/dL", refMin: 0.7, refMax: 1.3 },
      { test: "ALP", value: 112, unit: "U/L", refMin: 44, refMax: 147 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 142, unit: "mmHg" },
      { type: "BMI", value: 29.2, unit: "kg/m²" },
    ],
    allergies: ["Penicillin", "Contrast dye"],
    smokingStatus: "Former smoker",
    location: { city: "Phoenix", state: "AZ", country: "US", lat: 33.4484, lng: -112.0740 },
  },
  {
    patientCode: "PT-007",
    demographics: { age: 52, sex: "Female", ethnicity: "African American" },
    conditions: [
      { code: "C50", name: "Breast Cancer", status: "active" },
      { code: "Z17", name: "Estrogen Receptor Positive", status: "active" },
    ],
    medications: [
      { name: "Anastrozole", dosage: "1mg", frequency: "daily" },
      { name: "Palbociclib", dosage: "125mg", frequency: "daily for 21 days" },
    ],
    labResults: [
      { test: "CA 15-3", value: 42, unit: "U/mL", refMin: 0, refMax: 30 },
      { test: "Hemoglobin", value: 12.1, unit: "g/dL", refMin: 12.0, refMax: 16.0 },
      { test: "Neutrophils", value: 1.8, unit: "K/µL", refMin: 1.8, refMax: 7.7 },
      { test: "ALT", value: 28, unit: "U/L", refMin: 7, refMax: 56 },
      { test: "Creatinine", value: 0.8, unit: "mg/dL", refMin: 0.5, refMax: 1.1 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 118, unit: "mmHg" },
      { type: "BMI", value: 27.6, unit: "kg/m²" },
      { type: "ECOG Performance", value: 0, unit: "score" },
    ],
    allergies: ["Taxol"],
    smokingStatus: "Never smoked",
    location: { city: "Atlanta", state: "GA", country: "US", lat: 33.7490, lng: -84.3880 },
  },
  {
    patientCode: "PT-008",
    demographics: { age: 42, sex: "Male", ethnicity: "Hispanic" },
    conditions: [
      { code: "K50", name: "Crohn's Disease", status: "active" },
      { code: "D50", name: "Iron Deficiency Anemia", status: "active" },
    ],
    medications: [
      { name: "Adalimumab", dosage: "40mg", frequency: "every 2 weeks" },
      { name: "Ferrous Sulfate", dosage: "325mg", frequency: "daily" },
    ],
    labResults: [
      { test: "Hemoglobin", value: 10.2, unit: "g/dL", refMin: 13.5, refMax: 17.5 },
      { test: "CRP", value: 18.4, unit: "mg/L", refMin: 0, refMax: 1.0 },
      { test: "Calprotectin", value: 380, unit: "µg/g", refMin: 0, refMax: 50 },
      { test: "Albumin", value: 3.2, unit: "g/dL", refMin: 3.5, refMax: 5.0 },
      { test: "WBC", value: 11.2, unit: "K/µL", refMin: 4.5, refMax: 11.0 },
    ],
    vitalSigns: [
      { type: "Systolic BP", value: 115, unit: "mmHg" },
      { type: "BMI", value: 21.8, unit: "kg/m²" },
    ],
    allergies: [],
    smokingStatus: "Current smoker",
    location: { city: "Miami", state: "FL", country: "US", lat: 25.7617, lng: -80.1918 },
  },
];

const MOCK_TRIALS = [
  {
    nctId: "NCT-MOCK-001",
    title: "PIONEER-T2D: Novel GLP-1/GIP Dual Agonist in Type 2 Diabetes",
    sponsor: "Novo Nordisk",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Type 2 Diabetes Mellitus"],
    intervention: "Tirzepatide 15mg weekly injection",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Adults aged 18 to 75 years
- Diagnosis of Type 2 Diabetes Mellitus for at least 6 months
- HbA1c between 7.5% and 11.0% at screening
- BMI of 25 kg/m² or greater
- On stable antidiabetic therapy for at least 3 months

Exclusion Criteria:
- Type 1 Diabetes or LADA
- eGFR less than 30 mL/min/1.73m²
- Active cardiovascular event in past 6 months
- Pregnancy or breastfeeding
- Prior use of GLP-1 receptor agonist within 3 months`,
    minAge: 18,
    maxAge: 75,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "Baylor College of Medicine", city: "Houston", state: "TX", country: "US", lat: 29.7094, lng: -95.3972 },
      { facility: "Mayo Clinic", city: "Rochester", state: "MN", country: "US", lat: 44.0224, lng: -92.4688 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-002",
    title: "ELEVATE-NSCLC: Pembrolizumab + Novel KRAS G12C Inhibitor",
    sponsor: "Merck Sharp & Dohme",
    phase: "Phase 2",
    status: "RECRUITING",
    conditions: ["Non-Small Cell Lung Cancer", "KRAS G12C Mutation"],
    intervention: "Pembrolizumab 200mg + Adagrasib 400mg",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Age 18 years or older
- Histologically confirmed NSCLC
- KRAS G12C mutation confirmed by molecular testing
- ECOG performance status 0 or 1
- Received at least one prior line of platinum-based chemotherapy
- Adequate bone marrow function: Hemoglobin ≥ 9 g/dL, Platelets ≥ 100 K/µL

Exclusion Criteria:
- Active brain metastases requiring corticosteroids
- Prior KRAS-targeted therapy
- Active autoimmune disease requiring systemic treatment
- Prior checkpoint inhibitor toxicity Grade 3 or higher
- Active hepatitis B or C infection`,
    minAge: 18,
    maxAge: 99,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "Johns Hopkins Oncology", city: "Baltimore", state: "MD", country: "US", lat: 39.2968, lng: -76.5926 },
      { facility: "Dana-Farber Cancer Institute", city: "Boston", state: "MA", country: "US", lat: 42.3372, lng: -71.1069 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-003",
    title: "SERENA-RA: JAK1 Selective Inhibitor in Moderate-to-Severe Rheumatoid Arthritis",
    sponsor: "AbbVie",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Rheumatoid Arthritis"],
    intervention: "Upadacitinib 15mg once daily",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Adults aged 18 to 65 years
- Diagnosis of moderate-to-severe Rheumatoid Arthritis per ACR/EULAR criteria
- Inadequate response or intolerance to methotrexate
- CRP greater than 1.0 mg/L or ESR greater than 28 mm/hr at screening
- At least 6 tender and 6 swollen joints at baseline

Exclusion Criteria:
- Active or serious infections within 6 months
- Prior treatment with any JAK inhibitor
- Absolute lymphocyte count less than 0.5 K/µL
- Pregnant or planning pregnancy
- Active malignancy within 5 years (except non-melanoma skin cancer)
- History of thrombosis`,
    minAge: 18,
    maxAge: 65,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "University of Colorado Hospital", city: "Denver", state: "CO", country: "US", lat: 39.7461, lng: -104.8381 },
      { facility: "Brigham and Women's Hospital", city: "Boston", state: "MA", country: "US", lat: 42.3358, lng: -71.1079 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-004",
    title: "APEX-CAD: Novel Factor XIa Inhibitor for Secondary Prevention in CAD",
    sponsor: "Bristol Myers Squibb",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Coronary Artery Disease", "Atrial Fibrillation"],
    intervention: "Milvexian 200mg twice daily",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Age 45 to 80 years
- Diagnosis of Coronary Artery Disease (prior MI or stable angina)
- On stable antiplatelet or anticoagulant therapy
- LDL Cholesterol less than 100 mg/dL on statin therapy
- LVEF greater than 35%

Exclusion Criteria:
- Active bleeding or high bleeding risk
- Severe renal impairment: Creatinine greater than 2.0 mg/dL
- Severe hepatic impairment
- Recent stroke within 3 months
- Planned major surgery within 6 months
- Concomitant use of strong CYP3A4 inhibitors`,
    minAge: 45,
    maxAge: 80,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "UCSF Medical Center", city: "San Francisco", state: "CA", country: "US", lat: 37.7628, lng: -122.4581 },
      { facility: "Cleveland Clinic", city: "Cleveland", state: "OH", country: "US", lat: 41.5018, lng: -81.6209 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-005",
    title: "CLARITY-MS: Ocrelizumab vs. High-Efficacy Therapy in Early RRMS",
    sponsor: "Roche/Genentech",
    phase: "Phase 4",
    status: "RECRUITING",
    conditions: ["Multiple Sclerosis", "Relapsing Remitting Multiple Sclerosis"],
    intervention: "Ocrelizumab 600mg IV every 6 months",
    interventionType: "Biological",
    eligibilityText: `Inclusion Criteria:
- Age 18 to 55 years
- Confirmed diagnosis of Relapsing-Remitting Multiple Sclerosis (McDonald 2017 criteria)
- EDSS score between 0 and 5.0 at screening
- At least 1 relapse in past 2 years or MRI evidence of active disease (≥1 new T2 lesion)
- Vitamin D level above 20 ng/mL or supplementation

Exclusion Criteria:
- Prior treatment with anti-CD20 therapy
- Active hepatitis B infection
- Absolute lymphocyte count below 0.8 K/µL
- Pregnancy or breastfeeding
- Active malignancy
- Progressive MS (primary or secondary)`,
    minAge: 18,
    maxAge: 55,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "Massachusetts General Hospital", city: "Boston", state: "MA", country: "US", lat: 42.3626, lng: -71.0686 },
      { facility: "UCSF Neurology", city: "San Francisco", state: "CA", country: "US", lat: 37.7628, lng: -122.4581 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-006",
    title: "PREVAIL-PCa: Olaparib in mCRPC with HRR Gene Alterations",
    sponsor: "AstraZeneca",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Prostate Cancer", "Metastatic Castration-Resistant Prostate Cancer"],
    intervention: "Olaparib 300mg twice daily",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Male, age 18 years or older
- Histologically confirmed prostate cancer
- Castration-resistant disease: serum testosterone less than 50 ng/dL
- Progression on enzalutamide or abiraterone
- HRR gene alteration (BRCA1/2, ATM, CDK12, etc.)
- PSA greater than 2 ng/mL

Exclusion Criteria:
- Prior treatment with PARP inhibitor
- Active second malignancy
- Creatinine greater than 1.5 × ULN
- Prior platinum-based chemotherapy for prostate cancer
- Symptomatic brain metastases`,
    minAge: 18,
    maxAge: 99,
    acceptsHealthyVolunteers: false,
    sex: "MALE",
    locations: [
      { facility: "Mayo Clinic Arizona", city: "Phoenix", state: "AZ", country: "US", lat: 33.5234, lng: -111.9246 },
      { facility: "MD Anderson Cancer Center", city: "Houston", state: "TX", country: "US", lat: 29.7068, lng: -95.3994 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-007",
    title: "MONARCH-BC: Abemaciclib + Fulvestrant in HR+/HER2- Advanced Breast Cancer",
    sponsor: "Eli Lilly",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Breast Cancer", "HR-positive Breast Cancer"],
    intervention: "Abemaciclib 150mg BID + Fulvestrant 500mg IM",
    interventionType: "Drug",
    eligibilityText: `Inclusion Criteria:
- Female, age 18 years or older
- Histologically confirmed HR-positive, HER2-negative breast cancer
- Locally advanced or metastatic disease
- ECOG performance status 0 or 1
- Post-menopausal or receiving LHRH agonist therapy
- Prior progression on CDK4/6 inhibitor-naive (first line) or progression on prior endocrine therapy

Exclusion Criteria:
- HER2-positive or triple-negative breast cancer
- Active CNS metastases
- ANC less than 1.5 K/µL or Hemoglobin less than 10 g/dL
- Severe hepatic impairment
- Prior chemotherapy for metastatic disease (more than 1 line)
- Active inflammatory bowel disease`,
    minAge: 18,
    maxAge: 99,
    acceptsHealthyVolunteers: false,
    sex: "FEMALE",
    locations: [
      { facility: "Emory Winship Cancer Institute", city: "Atlanta", state: "GA", country: "US", lat: 33.7954, lng: -84.3248 },
      { facility: "Moffitt Cancer Center", city: "Tampa", state: "FL", country: "US", lat: 28.0595, lng: -82.4125 },
    ],
    isMockData: true,
  },
  {
    nctId: "NCT-MOCK-008",
    title: "RESOLVE-IBD: Risankizumab Induction and Maintenance in Crohn's Disease",
    sponsor: "AbbVie",
    phase: "Phase 3",
    status: "RECRUITING",
    conditions: ["Crohn's Disease", "Inflammatory Bowel Disease"],
    intervention: "Risankizumab 600mg IV induction, then 360mg SC maintenance",
    interventionType: "Biological",
    eligibilityText: `Inclusion Criteria:
- Adults aged 18 to 70 years
- Confirmed diagnosis of Crohn's Disease ≥ 3 months
- Moderate-to-severe disease: CDAI 220-450 or SES-CD ≥ 7
- Inadequate response or intolerance to anti-TNF therapy
- CRP greater than 5 mg/L or fecal calprotectin greater than 250 µg/g at screening
- Albumin greater than 2.5 g/dL

Exclusion Criteria:
- Short bowel syndrome or stoma
- Current smoking (active smoker)
- Active TB or other serious infection
- Prior use of anti-IL-23 therapy
- Pregnancy
- Hemoglobin less than 8.5 g/dL`,
    minAge: 18,
    maxAge: 70,
    acceptsHealthyVolunteers: false,
    sex: "ALL",
    locations: [
      { facility: "University of Miami Health", city: "Miami", state: "FL", country: "US", lat: 25.7909, lng: -80.2090 },
      { facility: "Mayo Clinic Florida", city: "Jacksonville", state: "FL", country: "US", lat: 30.2538, lng: -81.5638 },
    ],
    isMockData: true,
  },
];

export const seedMockData = action({
  args: { parseCriteria: v.optional(v.boolean()) },
  returns: v.object({
    patientsCreated: v.number(),
    trialsCreated: v.number(),
  }),
  handler: async (ctx, args) => {
    const parseCriteria = args.parseCriteria ?? true;
    let patientsCreated = 0;
    let trialsCreated = 0;

    // Seed patients
    for (const p of MOCK_PATIENTS) {
      const id: string = await ctx.runMutation(internal.patients.createInternal, p);
      if (id) patientsCreated++;
    }

    // Seed trials + parse criteria
    for (const t of MOCK_TRIALS) {
      const trialId: string = await ctx.runMutation(internal.trials.createInternal, t);
      if (trialId) {
        trialsCreated++;
        if (parseCriteria && t.eligibilityText) {
          await ctx.runAction(internal.criteriaParser.parseCriteriaForTrial, {
            trialId: trialId as any,
            eligibilityText: t.eligibilityText,
          });
        }
      }
    }

    return { patientsCreated, trialsCreated };
  },
});
