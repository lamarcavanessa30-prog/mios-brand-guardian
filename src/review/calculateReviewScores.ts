import type { AuditDimension, DimensionScore, ReviewFinding, Score, Severity } from "../domain/types";

export const REVIEW_DIMENSIONS: AuditDimension[] = [
  "brand_consistency",
  "anti_slop",
  "preflight_quality",
];

export const SEVERITY_PENALTIES: Record<Severity, number> = {
  low: 4,
  medium: 12,
  high: 25,
  critical: 45,
};

const LOW_PENALTY_CAP_PER_DIMENSION = 12;

export function calculateReviewScores(findings: ReviewFinding[]) {
  const uniqueFindings = dedupeFindingsForScoring(findings);
  const dimensionScores = REVIEW_DIMENSIONS.map((dimension) =>
    calculateDimensionScore(dimension, uniqueFindings),
  );
  const averageScore = Math.round(
    dimensionScores.reduce((sum, item) => sum + item.score.value, 0) / dimensionScores.length,
  );
  const cappedScore = applySeverityCaps(averageScore, uniqueFindings);

  return {
    overallScore: createScore(cappedScore),
    dimensionScores,
  };
}

export function createScore(value: number): Score {
  const normalizedValue = clampScore(value);

  return {
    value: normalizedValue,
    label: createScoreLabel(normalizedValue),
  };
}

export function getWorstFinding(findings: ReviewFinding[]) {
  const severityRank: Record<Severity, number> = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4,
  };

  return [...findings].sort((a, b) => {
    const severityDelta = severityRank[b.severity] - severityRank[a.severity];
    if (severityDelta !== 0) {
      return severityDelta;
    }

    return a.dimension.localeCompare(b.dimension) || a.title.localeCompare(b.title);
  })[0];
}

function calculateDimensionScore(
  dimension: AuditDimension,
  findings: ReviewFinding[],
): DimensionScore {
  const dimensionFindings = findings.filter((finding) => finding.dimension === dimension);
  const lowCount = dimensionFindings.filter((finding) => finding.severity === "low").length;
  const nonLowPenalty = dimensionFindings
    .filter((finding) => finding.severity !== "low")
    .reduce((sum, finding) => sum + SEVERITY_PENALTIES[finding.severity], 0);
  const lowPenalty = Math.min(lowCount * SEVERITY_PENALTIES.low, LOW_PENALTY_CAP_PER_DIMENSION);

  return {
    dimension,
    score: createScore(100 - nonLowPenalty - lowPenalty),
  };
}

function applySeverityCaps(score: number, findings: ReviewFinding[]) {
  if (findings.some((finding) => finding.severity === "critical")) {
    return Math.min(score, 39);
  }

  if (findings.some((finding) => finding.severity === "high")) {
    return Math.min(score, 74);
  }

  return score;
}

function dedupeFindingsForScoring(findings: ReviewFinding[]) {
  const seen = new Set<string>();

  return findings.filter((finding) => {
    const key = [
      finding.dimension,
      finding.severity,
      finding.title,
      finding.evidence.excerpt.toLowerCase(),
    ].join("|");

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, value));
}

function createScoreLabel(value: number) {
  if (value >= 85) {
    return "Solido";
  }

  if (value >= 70) {
    return "Da migliorare";
  }

  if (value >= 55) {
    return "Debole";
  }

  return "Critico";
}
