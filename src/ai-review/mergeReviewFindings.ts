import type { ReviewFinding, Severity } from "../domain/types";

const SEVERITY_RANK: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function mergeReviewFindings(
  deterministicFindings: ReviewFinding[],
  aiFindings: ReviewFinding[],
): ReviewFinding[] {
  const merged = new Map<string, ReviewFinding>();

  [...deterministicFindings, ...aiFindings].forEach((finding) => {
    const key = createMergeKey(finding);
    const existing = merged.get(key);

    if (!existing || SEVERITY_RANK[finding.severity] > SEVERITY_RANK[existing.severity]) {
      merged.set(key, finding);
    }
  });

  return [...merged.values()].sort(compareFindings);
}

function createMergeKey(finding: ReviewFinding) {
  return [
    finding.dimension,
    finding.title.toLowerCase().replace(/\s+/g, " ").trim(),
    finding.evidence.excerpt.toLowerCase().replace(/\s+/g, " ").trim(),
  ].join("|");
}

function compareFindings(a: ReviewFinding, b: ReviewFinding) {
  return (
    a.dimension.localeCompare(b.dimension) ||
    SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] ||
    a.title.localeCompare(b.title) ||
    a.id.localeCompare(b.id)
  );
}

