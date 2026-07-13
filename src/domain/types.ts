import type { Channel } from "./channels";
import type { Verdict } from "./verdicts";

export type ISODateTime = string;

export type BrandCalibration = {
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
  content: string;
  channel: Channel;
  createdAt: ISODateTime;
};

export type Score = {
  value: number;
  label: string;
};

export type Severity = "low" | "medium" | "high" | "critical";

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

export type ReviewResult = {
  id: string;
  check: ContentCheck;
  calibration: BrandCalibration;
  verdict: Verdict;
  score: Score;
  mainReason: string;
  mainProblem: Problem;
  problems: Problem[];
  fixes: Fix[];
  evidence: Evidence[];
  risks?: Problem[];
  createdAt: ISODateTime;
};
