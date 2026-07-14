import type { ReviewFinding } from "../domain/types";
import type { AiReviewInput } from "./aiReviewTypes";

type AiReviewEndpointSuccess = {
  ok: true;
  findings: ReviewFinding[];
  limitations?: string[];
};

type AiReviewEndpointFailure = {
  ok: false;
  error: string;
};

export type AiReviewEndpointResult = AiReviewEndpointSuccess | AiReviewEndpointFailure;

const DEFAULT_TIMEOUT_MS = 20_000;

export async function callAiReviewEndpoint(
  input: AiReviewInput,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<AiReviewEndpointResult> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("/api/ai-review", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, error: "AI review unavailable." };
    }

    return parseEndpointResponse(await response.json());
  } catch {
    return { ok: false, error: "AI review unavailable." };
  } finally {
    window.clearTimeout(timeout);
  }
}

function parseEndpointResponse(value: unknown): AiReviewEndpointResult {
  if (!isRecord(value) || value.ok !== true || !Array.isArray(value.findings)) {
    return { ok: false, error: "AI review response invalid." };
  }

  return {
    ok: true,
    findings: value.findings.filter(isReviewFinding),
    limitations: Array.isArray(value.limitations) ? value.limitations.map(String) : undefined,
  };
}

function isReviewFinding(value: unknown): value is ReviewFinding {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.dimension === "string" &&
    typeof value.severity === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    isRecord(value.evidence) &&
    typeof value.evidence.excerpt === "string" &&
    typeof value.evidence.reason === "string" &&
    isRecord(value.fix) &&
    typeof value.fix.id === "string" &&
    typeof value.fix.title === "string" &&
    typeof value.fix.description === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
