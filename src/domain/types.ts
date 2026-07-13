import type { Channel } from "./channels";
import type { Verdict } from "./verdicts";

export type ISODateTime = string;

export const CONTENT_OBJECTIVES = [
  "awareness",
  "engagement",
  "conversion",
  "trust",
  "education",
] as const;

export type ContentObjective = (typeof CONTENT_OBJECTIVES)[number];

export const CONTENT_OBJECTIVE_LABELS: Record<ContentObjective, string> = {
  awareness: "Far capire il brand",
  engagement: "Generare interazione",
  conversion: "Portare a un'azione",
  trust: "Costruire fiducia",
  education: "Spiegare o educare",
};

export type BrandCalibration = {
  id: string;
  brandName: string;
  description: string;
  audience: string;
  voiceTone: string[];
  values: string[];
  avoidedPatterns: string[];
  alignedExamples: string[];
  channels: Channel[];
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type ContentCheck = {
  id: string;
  brandCalibrationId: string;
  content: string;
  channel: Channel;
  objective: ContentObjective;
  createdAt: ISODateTime;
};

export type Score = {
  value: number;
  label: string;
};

export type Severity = "low" | "medium" | "high" | "critical";

export type AuditDimension = "brand_consistency" | "anti_slop" | "preflight_quality";

export type Evidence = {
  excerpt: string;
  reason: string;
};

export type Problem = {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  evidence?: Evidence;
};

export type Fix = {
  id: string;
  title: string;
  description: string;
};

export type ReviewFinding = {
  id: string;
  dimension: AuditDimension;
  severity: Severity;
  title: string;
  description: string;
  evidence: Evidence;
  fix: Fix;
};

export type DimensionScore = {
  dimension: AuditDimension;
  score: Score;
};

export type ReviewResult = {
  id: string;
  check: ContentCheck;
  calibration: BrandCalibration;
  verdict: Verdict;
  score: Score;
  dimensionScores: DimensionScore[];
  findings: ReviewFinding[];
  mainReason: string;
  mainFinding?: ReviewFinding;
  createdAt: ISODateTime;
};
