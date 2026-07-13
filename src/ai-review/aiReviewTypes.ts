import type {
  AuditDimension,
  BrandCalibration,
  ContentCheck,
  ReviewFinding,
  Severity,
} from "../domain/types";

export type AiReviewInput = {
  calibration: BrandCalibration;
  check: ContentCheck;
  deterministicFindings: ReviewFinding[];
  language: "it" | "en" | "unknown";
};

export type AiReviewFinding = {
  dimension: AuditDimension;
  severity: Severity;
  title: string;
  description: string;
  evidence: string;
  fix: string;
  uncertainty?: string;
};

export type AiReviewResponse = {
  findings: AiReviewFinding[];
  limitations?: string[];
};

export type AiReviewValidationResult =
  | {
      ok: true;
      response: AiReviewResponse;
    }
  | {
      ok: false;
      errors: string[];
    };

