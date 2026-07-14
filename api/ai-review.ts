import type { AiReviewInput } from "../src/ai-review/aiReviewTypes";
import { buildAiReviewPrompt } from "../src/ai-review/buildAiReviewPrompt";
import {
  normalizeAiFindingToReviewFinding,
  parseAndValidateAiReviewResponse,
} from "../src/ai-review/validateAiReviewResponse";

type ServerRequest = {
  method?: string;
  body?: unknown;
};

type ServerResponse = {
  status: (statusCode: number) => ServerResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_MODEL = "gpt-4o-mini";

export default async function handler(req: ServerRequest, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed." });
    return;
  }

  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    res.status(503).json({ ok: false, error: "AI review is not configured." });
    return;
  }

  const input = parseInput(req.body);

  if (!input) {
    res.status(400).json({ ok: false, error: "Invalid AI review request." });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const prompt = buildAiReviewPrompt(input);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Return strict JSON only. Do not include markdown, explanations, or text outside JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      res.status(502).json({ ok: false, error: "AI provider unavailable." });
      return;
    }

    const providerResponse = await response.json();
    const rawContent = extractMessageContent(providerResponse);

    if (!rawContent) {
      res.status(502).json({ ok: false, error: "AI response was empty." });
      return;
    }

    const validation = parseAndValidateAiReviewResponse(rawContent, input.check.content);

    if (!validation.ok) {
      res.status(502).json({ ok: false, error: "AI response was invalid." });
      return;
    }

    res.status(200).json({
      ok: true,
      findings: validation.response.findings.map(normalizeAiFindingToReviewFinding),
      limitations: validation.response.limitations,
    });
  } catch (error) {
    if (isAbortError(error)) {
      res.status(504).json({ ok: false, error: "AI review timed out." });
      return;
    }

    res.status(502).json({ ok: false, error: "AI review failed." });
  } finally {
    clearTimeout(timeout);
  }
}

function parseInput(body: unknown): AiReviewInput | null {
  const value = typeof body === "string" ? parseJson(body) : body;

  if (!isRecord(value) || !isRecord(value.calibration) || !isRecord(value.check)) {
    return null;
  }

  if (typeof value.check.content !== "string" || value.check.content.trim().length === 0) {
    return null;
  }

  if (!Array.isArray(value.deterministicFindings)) {
    return null;
  }

  return value as AiReviewInput;
}

function parseJson(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function extractMessageContent(value: unknown) {
  if (!isRecord(value) || !Array.isArray(value.choices)) {
    return "";
  }

  const firstChoice = value.choices[0];

  if (!isRecord(firstChoice) || !isRecord(firstChoice.message)) {
    return "";
  }

  return typeof firstChoice.message.content === "string" ? firstChoice.message.content : "";
}

function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
