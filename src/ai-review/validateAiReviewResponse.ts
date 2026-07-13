import type { AuditDimension, ReviewFinding, Severity } from "../domain/types";
import type { AiReviewFinding, AiReviewResponse, AiReviewValidationResult } from "./aiReviewTypes";

const ALLOWED_DIMENSIONS: AuditDimension[] = [
  "brand_consistency",
  "anti_slop",
  "preflight_quality",
];

const ALLOWED_SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];
const MAX_AI_FINDINGS = 8;

export function parseAndValidateAiReviewResponse(
  rawResponse: string,
  content: string,
): AiReviewValidationResult {
  try {
    return validateAiReviewResponse(JSON.parse(rawResponse), content);
  } catch {
    return {
      ok: false,
      errors: ["AI response is not valid JSON."],
    };
  }
}

export function validateAiReviewResponse(
  value: unknown,
  content: string,
): AiReviewValidationResult {
  if (!isRecord(value) || !Array.isArray(value.findings)) {
    return {
      ok: false,
      errors: ["AI response must contain a findings array."],
    };
  }

  const errors: string[] = [];
  const findings = value.findings
    .slice(0, MAX_AI_FINDINGS)
    .map((finding) => normalizeAiFinding(finding, content, errors))
    .filter((finding): finding is AiReviewFinding => finding !== null);

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
    };
  }

  return {
    ok: true,
    response: {
      findings: dedupeAiFindings(findings),
      limitations: Array.isArray(value.limitations)
        ? value.limitations.map(String).map(normalizeText).filter(Boolean).slice(0, 5)
        : undefined,
    },
  };
}

export function normalizeAiFindingToReviewFinding(
  finding: AiReviewFinding,
  index: number,
): ReviewFinding {
  const idBase = [
    "ai",
    finding.dimension,
    finding.severity,
    finding.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  ]
    .join("-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return {
    id: `${idBase}-${index + 1}`,
    dimension: finding.dimension,
    severity: finding.severity,
    title: finding.title,
    description: finding.description,
    evidence: {
      excerpt: finding.evidence,
      reason: finding.uncertainty
        ? `${finding.description} Limite: ${finding.uncertainty}`
        : finding.description,
    },
    fix: {
      id: `fix-${idBase}-${index + 1}`,
      title: "Suggerimento contestuale",
      description: finding.fix,
    },
  };
}

function normalizeAiFinding(
  value: unknown,
  content: string,
  errors: string[],
): AiReviewFinding | null {
  if (!isRecord(value)) {
    errors.push("Finding must be an object.");
    return null;
  }

  const dimension = normalizeText(value.dimension);
  const severity = normalizeText(value.severity);
  const title = normalizeText(value.title);
  const description = normalizeText(value.description);
  const evidence = normalizeText(value.evidence);
  const fix = normalizeText(value.fix);
  const uncertainty = normalizeText(value.uncertainty);

  if (!ALLOWED_DIMENSIONS.includes(dimension as AuditDimension)) {
    errors.push(`Unknown dimension: ${dimension || "(empty)"}.`);
    return null;
  }

  if (!ALLOWED_SEVERITIES.includes(severity as Severity)) {
    errors.push(`Unknown severity: ${severity || "(empty)"}.`);
    return null;
  }

  if (!title || !description || !evidence || !fix) {
    errors.push("Finding is missing title, description, evidence, or fix.");
    return null;
  }

  if (!content.includes(evidence)) {
    errors.push("Finding evidence must be an exact excerpt from the reviewed content.");
    return null;
  }

  return {
    dimension: dimension as AuditDimension,
    severity: severity as Severity,
    title,
    description,
    evidence,
    fix,
    uncertainty: uncertainty || undefined,
  };
}

function dedupeAiFindings(findings: AiReviewFinding[]) {
  const seen = new Set<string>();

  return findings.filter((finding) => {
    const key = [
      finding.dimension,
      finding.severity,
      finding.title.toLowerCase(),
      finding.evidence.toLowerCase(),
    ].join("|");

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

