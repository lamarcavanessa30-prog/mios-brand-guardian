import type { BrandCalibration, ContentCheck, ReviewFinding, ReviewResult } from "../domain/types";
import { calculateReviewScores, getWorstFinding } from "./calculateReviewScores";
import { determineVerdict } from "./determineVerdict";

export function buildReviewResult(
  calibration: BrandCalibration,
  check: ContentCheck,
  findings: ReviewFinding[],
  now = new Date(),
): ReviewResult {
  const { overallScore, dimensionScores } = calculateReviewScores(findings);
  const verdict = determineVerdict(findings, overallScore);
  const mainFinding = getWorstFinding(findings);

  return {
    id: `review-${now.getTime().toString(36)}`,
    calibration,
    check,
    verdict,
    score: overallScore,
    dimensionScores,
    findings,
    mainReason: createMainReason(findings, overallScore, mainFinding),
    mainFinding,
    createdAt: now.toISOString(),
  };
}

function createMainReason(
  findings: ReviewFinding[],
  overallScore: ReviewResult["score"],
  mainFinding?: ReviewFinding,
) {
  if (!mainFinding) {
    return `Nessun finding rilevato dai controlli locali. Score preliminare ${overallScore.value}/100.`;
  }

  const relevantCount = findings.filter(
    (finding) => finding.severity === mainFinding.severity,
  ).length;

  return `Verdetto guidato da ${relevantCount} finding di severita' ${mainFinding.severity}. Il principale riguarda: ${mainFinding.title}.`;
}
