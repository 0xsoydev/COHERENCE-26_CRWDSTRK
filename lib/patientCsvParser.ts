import Papa from "papaparse";

export interface ParsedPatient {
  patientCode: string;
  demographics: {
    age: number;
    sex: string;
    ethnicity?: string;
  };
  conditions: Array<{
    code: string;
    name: string;
    status: string;
  }>;
  medications: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
  }>;
  labResults: Array<{
    test: string;
    value: number;
    unit: string;
    refMin?: number;
    refMax?: number;
  }>;
  vitalSigns?: Array<{
    type: string;
    value: number;
    unit: string;
  }>;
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

export interface ParseResult {
  patients: ParsedPatient[];
  errors: Array<{ row: number; message: string }>;
  warnings: Array<{ row: number; message: string }>;
}

export interface ColumnMapping {
  csvColumn: string;
  targetField: string;
}

const FIELD_MAPPINGS: Record<string, string[]> = {
  patientCode: ["patientcode", "patient_code", "patient id", "patientid", "id", "mrn"],
  age: ["age", "patient_age"],
  sex: ["sex", "gender", "patient_sex"],
  ethnicity: ["ethnicity", "race", "ethnicity_race"],
  condition1: ["condition1", "condition_1", "diagnosis1", "primary_diagnosis", "diagnosis"],
  condition2: ["condition2", "condition_2", "diagnosis2", "secondary_diagnosis"],
  condition3: ["condition3", "condition_3", "diagnosis3"],
  conditionStatus: ["condition_status", "conditionstatus", "status"],
  medication1: ["medication1", "medication_1", "drug1", "current_medication"],
  medication2: ["medication2", "medication_2", "drug2"],
  medicationDosage: ["dosage", "dose", "medication_dosage"],
  medicationFrequency: ["frequency", "medication_frequency"],
  hba1c: ["hba1c", "hgba1c", "hemoglobin_a1c", "a1c"],
  glucose: ["glucose", "fasting_glucose", "blood_glucose", "fbs"],
  creatinine: ["creatinine", "serum_creatinine"],
  hemoglobin: ["hemoglobin", "hgb", "hb"],
  platelets: ["platelets", "platelet_count", "plt"],
  wbc: ["wbc", "white_blood_cell", "white_blood_cells"],
  ldl: ["ldl", "ldl_cholesterol", "ldl_c"],
  egfr: ["egfr", "gfr", "estimated_gfr"],
  alt: ["alt", "sgpt", "alanine_aminotransferase"],
  ast: ["ast", "sgot", "aspartate_aminotransferase"],
  bmi: ["bmi", "body_mass_index"],
  systolicBP: ["systolic", "systolic_bp", "sbp", "bp_systolic"],
  diastolicBP: ["diastolic", "diastolic_bp", "dbp", "bp_diastolic"],
  smokingStatus: ["smoking", "smoking_status", "smoker", "tobacco_use"],
  allergies: ["allergies", "allergy", "drug_allergies"],
  city: ["city", "location_city"],
  state: ["state", "province", "region", "location_state"],
  country: ["country", "nation"],
  lat: ["lat", "latitude", "gps_lat"],
  lng: ["lng", "lon", "longitude", "gps_lng"],
};

const LAB_TEST_MAPPINGS: Record<string, { test: string; unit: string; refMin?: number; refMax?: number }> = {
  hba1c: { test: "HbA1c", unit: "%", refMin: 4.0, refMax: 7.5 },
  glucose: { test: "Fasting Glucose", unit: "mg/dL", refMin: 70, refMax: 99 },
  creatinine: { test: "Creatinine", unit: "mg/dL", refMin: 0.7, refMax: 1.3 },
  hemoglobin: { test: "Hemoglobin", unit: "g/dL", refMin: 12.0, refMax: 17.5 },
  platelets: { test: "Platelet Count", unit: "K/µL", refMin: 150, refMax: 400 },
  wbc: { test: "WBC", unit: "K/µL", refMin: 4.5, refMax: 11.0 },
  ldl: { test: "LDL Cholesterol", unit: "mg/dL", refMin: 0, refMax: 100 },
  egfr: { test: "eGFR", unit: "mL/min/1.73m²", refMin: 60, refMax: 120 },
  alt: { test: "ALT", unit: "U/L", refMin: 7, refMax: 56 },
  ast: { test: "AST", unit: "U/L", refMin: 10, refMax: 40 },
};

function findMapping(csvHeader: string): string | null {
  const header = csvHeader.toLowerCase().trim();
  for (const [field, aliases] of Object.entries(FIELD_MAPPINGS)) {
    if (aliases.includes(header) || header.includes(field.toLowerCase())) {
      return field;
    }
  }
  return null;
}

export function detectColumnMappings(headers: string[]): ColumnMapping[] {
  return headers.map((h) => ({
    csvColumn: h,
    targetField: findMapping(h) || "",
  }));
}

export function parsePatientCSV(csvText: string): Promise<ParseResult> {
  return new Promise((resolve) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const patients: ParsedPatient[] = [];
        const errors: Array<{ row: number; message: string }> = [];
        const warnings: Array<{ row: number; message: string }> = [];

        const data = results.data as Record<string, string>[];

        data.forEach((row, rowIndex) => {
          const rowNum = rowIndex + 2;

          const mapped: Record<string, string> = {};
          Object.entries(row).forEach(([key, value]) => {
            const field = findMapping(key);
            if (field) {
              mapped[field] = value?.trim() ?? "";
            }
          });

          if (!mapped.patientCode && !mapped.patientcode) {
            errors.push({ row: rowNum, message: "Missing patient code/ID" });
            return;
          }

          const patientCode = mapped.patientCode || mapped.patientcode || `PT-${rowIndex + 1}`;

          const age = parseInt(mapped.age) || 0;
          if (age === 0) {
            warnings.push({ row: rowNum, message: "Age missing or invalid, defaulting to 0" });
          }

          const conditions: ParsedPatient["conditions"] = [];
          [mapped.condition1, mapped.condition2, mapped.condition3].forEach((cond, i) => {
            if (cond) {
              conditions.push({
                code: `COND-${i + 1}`,
                name: cond,
                status: mapped.conditionStatus?.toLowerCase() || "active",
              });
            }
          });

          const medications: ParsedPatient["medications"] = [];
          [mapped.medication1, mapped.medication2].forEach((med) => {
            if (med) {
              medications.push({
                name: med,
                dosage: mapped.medicationDosage,
                frequency: mapped.medicationFrequency,
              });
            }
          });

          const labResults: ParsedPatient["labResults"] = [];
          Object.entries(LAB_TEST_MAPPINGS).forEach(([field, config]) => {
            const value = parseFloat(mapped[field]);
            if (!isNaN(value)) {
              labResults.push({
                test: config.test,
                value,
                unit: config.unit,
                refMin: config.refMin,
                refMax: config.refMax,
              });
            }
          });

          const vitalSigns: ParsedPatient["vitalSigns"] = [];
          if (mapped.bmi) {
            const bmi = parseFloat(mapped.bmi);
            if (!isNaN(bmi)) {
              vitalSigns.push({ type: "BMI", value: bmi, unit: "kg/m²" });
            }
          }
          if (mapped.systolicBP) {
            const sbp = parseFloat(mapped.systolicBP);
            if (!isNaN(sbp)) {
              vitalSigns.push({ type: "Systolic BP", value: sbp, unit: "mmHg" });
            }
          }
          if (mapped.diastolicBP) {
            const dbp = parseFloat(mapped.diastolicBP);
            if (!isNaN(dbp)) {
              vitalSigns.push({ type: "Diastolic BP", value: dbp, unit: "mmHg" });
            }
          }

          const allergies: string[] = [];
          if (mapped.allergies) {
            mapped.allergies.split(/[;,]/).forEach((a) => {
              const trimmed = a.trim();
              if (trimmed) allergies.push(trimmed);
            });
          }

          patients.push({
            patientCode,
            demographics: {
              age: age || 40,
              sex: mapped.sex || "Unknown",
              ethnicity: mapped.ethnicity || undefined,
            },
            conditions,
            medications,
            labResults,
            vitalSigns: vitalSigns.length > 0 ? vitalSigns : undefined,
            allergies: allergies.length > 0 ? allergies : undefined,
            smokingStatus: mapped.smokingStatus || undefined,
            location: {
              city: mapped.city || "Unknown",
              state: mapped.state || "Unknown",
              country: mapped.country || "US",
              lat: mapped.lat ? parseFloat(mapped.lat) : undefined,
              lng: mapped.lng ? parseFloat(mapped.lng) : undefined,
            },
          });
        });

        resolve({ patients, errors, warnings });
      },
      error: (err: Error) => {
        resolve({
          patients: [],
          errors: [{ row: 0, message: err.message }],
          warnings: [],
        });
      },
    });
  });
}

export const SAMPLE_CSV_TEMPLATE = `patientCode,age,sex,ethnicity,condition1,conditionStatus,medication1,medicationDosage,hba1c,glucose,creatinine,bmi,systolicBP,smokingStatus,allergies,city,state
PT-001,52,Male,Caucasian,Type 2 Diabetes Mellitus,chronic,Metformin,1000mg,7.8,142,1.1,28.5,138,Former smoker,Penicillin,Houston,TX
PT-002,45,Female,Hispanic,Rheumatoid Arthritis,active,Methotrexate,15mg,,,,95,22.3,118,Never smoked,,Denver,CO
PT-003,68,Male,African American,Coronary Artery Disease,chronic,Atorvastatin,40mg,,,1.4,27.2,144,Former smoker,Amiodarone,San Francisco,CA`;
