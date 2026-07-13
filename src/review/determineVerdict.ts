import type { ReviewFinding, Score } from "../domain/types";
import type { Verdict } from "../domain/verdicts";

export const VERDICT_THRESHOLDS = {
  publishMinScore: 85,
  improveMinScore: 70,
  rewriteMinScore: 55,
} as const;

export function determineVerdict(findings: ReviewFinding[], overallScore: Score): Verdict {
  if (findings.some((finding) => finding.severity === "critical")) {
    return "do_not_publish";
  }

  if (
    findings.some(
      (finding) =>
        finding.dimension === "brand_consistency" && finding.severity === "high",
    )
  ) {
    return "do_not_publish";
  }

  if (findings.some((finding) => finding.severity === "high")) {
    return "rewrite";
  }

  if (overallScore.value >= VERDICT_THRESHOLDS.publishMinScore) {
    return "publish";
  }

  if (overallScore.value >= VERDICT_THRESHOLDS.improveMinScore) {
    return "improve_before_publishing";
  }

  if (overallScore.value >= VERDICT_THRESHOLDS.rewriteMinScore) {
    return "rewrite";
  }

  return "do_not_publish";
}
