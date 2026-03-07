"use client";

import { FileDown } from "lucide-react";
import { format } from "date-fns";

interface MatchReportData {
  patient: {
    patientCode: string;
    demographics: { age: number; sex: string; ethnicity?: string };
    conditions: Array<{ code: string; name: string; status: string }>;
    location: { city: string; state: string; country: string };
  };
  trial: {
    nctId?: string;
    title: string;
    sponsor: string;
    phase: string;
    status: string;
    conditions: string[];
    locations: Array<{ facility: string; city: string; state: string; country: string }>;
  };
  match: {
    overallScore: number;
    status: "ELIGIBLE" | "POTENTIAL" | "INELIGIBLE";
    explanation: string;
    matchedCriteria: Array<{
      type: string;
      category: string;
      rawText: string;
      passed: boolean;
      reason: string;
    }>;
    distance?: number;
    nearestSite?: string;
  };
}

interface PdfExportButtonProps {
  data: MatchReportData;
  className?: string;
}

export function PdfExportButton({ data, className }: PdfExportButtonProps) {
  const handleExport = () => {
    const { patient, trial, match } = data;
    const inclusions = match.matchedCriteria.filter(c => c.type === "INCLUSION");
    const exclusions = match.matchedCriteria.filter(c => c.type === "EXCLUSION");
    const passedInclusions = inclusions.filter(c => c.passed);
    const failedExclusions = exclusions.filter(c => !c.passed);

    const scoreClass = match.status === "ELIGIBLE" ? "score-eligible" : match.status === "POTENTIAL" ? "score-potential" : "score-ineligible";

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>TrialIQ Match Report - ${patient.patientCode}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              font-size: 11pt;
              line-height: 1.5;
              color: #1a1a2e;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #0d9488;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo { font-size: 24pt; font-weight: 700; color: #0d9488; }
            .subtitle { font-size: 10pt; color: #64748b; margin-top: 5px; }
            .section { margin-bottom: 25px; }
            .section-title { 
              font-size: 10pt; 
              font-weight: 600; 
              text-transform: uppercase; 
              letter-spacing: 1px;
              color: #64748b;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 5px;
              margin-bottom: 10px;
            }
            .score-badge {
              display: inline-block;
              padding: 8px 16px;
              border-radius: 8px;
              font-weight: 700;
              font-size: 14pt;
            }
            .score-eligible { background: #dcfce7; color: #166534; }
            .score-potential { background: #fef3c7; color: #92400e; }
            .score-ineligible { background: #fee2e2; color: #991b1b; }
            .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .card { 
              border: 1px solid #e2e8f0; 
              border-radius: 8px; 
              padding: 15px;
              background: #fafafa;
            }
            .card-title { font-weight: 600; margin-bottom: 8px; }
            .info-row { display: flex; justify-content: space-between; padding: 4px 0; }
            .info-label { color: #64748b; }
            .criterion { 
              padding: 8px 12px; 
              margin: 6px 0; 
              border-radius: 6px;
              font-size: 10pt;
            }
            .criterion-pass { background: #f0fdf4; border-left: 3px solid #22c55e; }
            .criterion-fail { background: #fef2f2; border-left: 3px solid #ef4444; }
            .criterion-type { font-size: 8pt; font-weight: 600; text-transform: uppercase; color: #64748b; }
            .footer { 
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              font-size: 9pt;
              color: #64748b;
              text-align: center;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">TrialIQ</div>
            <div class="subtitle">Clinical Trial Eligibility Report</div>
            <div style="margin-top: 15px; font-size: 9pt; color: #94a3b8;">
              Generated: ${format(new Date(), "PPP 'at' p")}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Eligibility Summary</div>
            <div style="text-align: center; padding: 20px;">
              <div class="score-badge ${scoreClass}">
                ${match.status} — Score: ${Math.round(match.overallScore)}%
              </div>
              ${match.distance !== undefined ? `
                <div style="margin-top: 10px; color: #64748b;">
                  Nearest trial site: ${match.distance} km away
                </div>
              ` : ""}
            </div>
          </div>

          <div class="section grid-2">
            <div class="card">
              <div class="card-title">Patient</div>
              <div class="info-row">
                <span class="info-label">Code</span>
                <span>${patient.patientCode}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Age / Sex</span>
                <span>${patient.demographics.age}y ${patient.demographics.sex}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Location</span>
                <span>${patient.location.city}, ${patient.location.state}</span>
              </div>
              <div style="margin-top: 10px;">
                <div style="font-size: 9pt; color: #64748b; margin-bottom: 5px;">Conditions:</div>
                ${patient.conditions.slice(0, 3).map(c => `<div style="font-size: 9pt;">• ${c.name}</div>`).join("")}
              </div>
            </div>

            <div class="card">
              <div class="card-title">Clinical Trial</div>
              <div style="font-size: 10pt; font-weight: 500; margin-bottom: 8px;">${trial.title}</div>
              <div class="info-row">
                <span class="info-label">NCT ID</span>
                <span>${trial.nctId || "N/A"}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Sponsor</span>
                <span>${trial.sponsor}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Phase / Status</span>
                <span>${trial.phase} · ${trial.status}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Conditions</span>
                <span>${trial.conditions.slice(0, 2).join(", ")}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">AI Explanation</div>
            <div style="background: #f0f9ff; padding: 12px; border-radius: 6px; font-size: 10pt;">
              ${match.explanation}
            </div>
          </div>

          <div class="section grid-2">
            <div>
              <div class="section-title">Inclusion Criteria (${passedInclusions.length}/${inclusions.length} met)</div>
              ${inclusions.slice(0, 10).map(c => `
                <div class="criterion ${c.passed ? 'criterion-pass' : 'criterion-fail'}">
                  <div class="criterion-type">${c.category}</div>
                  <div>${c.rawText}</div>
                  <div style="font-size: 9pt; color: #64748b; margin-top: 2px;">${c.reason}</div>
                </div>
              `).join("")}
            </div>

            <div>
              <div class="section-title">Exclusion Criteria (${exclusions.length - failedExclusions.length}/${exclusions.length} cleared)</div>
              ${exclusions.slice(0, 10).map(c => `
                <div class="criterion ${c.passed ? 'criterion-pass' : 'criterion-fail'}">
                  <div class="criterion-type">${c.category}</div>
                  <div>${c.rawText}</div>
                  <div style="font-size: 9pt; color: #64748b; margin-top: 2px;">${c.reason}</div>
                </div>
              `).join("")}
            </div>
          </div>

          ${match.nearestSite ? `
            <div class="section">
              <div class="section-title">Nearest Trial Site</div>
              <div class="card">${match.nearestSite}</div>
            </div>
          ` : ""}

          <div class="footer">
            <div>TrialIQ Clinical Trial Matching Platform</div>
            <div style="margin-top: 5px;">This report is for informational purposes only. Consult with a healthcare provider for medical decisions.</div>
            ${trial.nctId ? `<div style="margin-top: 5px;">View full trial details: https://clinicaltrials.gov/study/${trial.nctId}</div>` : ""}
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <button
      onClick={handleExport}
      className={className || "flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-all cursor-pointer"}
    >
      <FileDown className="h-4 w-4" />
      Export PDF
    </button>
  );
}
