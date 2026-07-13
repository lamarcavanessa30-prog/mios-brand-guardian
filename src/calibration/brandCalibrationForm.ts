import type { BrandCalibration } from "../domain/types";
import type { Channel } from "../domain/channels";

export const TONE_OPTIONS = [
  "Diretto",
  "Professionale",
  "Caldo",
  "Ironico",
  "Autorevole",
  "Essenziale",
] as const;

export type ToneOption = (typeof TONE_OPTIONS)[number];

export type BrandCalibrationFormState = {
  brandName: string;
  description: string;
  audience: string;
  selectedTone: ToneOption[];
  customTone: string;
  valuesText: string;
  avoidedPatternsText: string;
  alignedExamplesText: string;
  channels: Channel[];
};

export type BrandCalibrationField = keyof BrandCalibrationFormState;

export type BrandCalibrationErrors = Partial<Record<BrandCalibrationField, string>>;

const LIMITS = {
  brandName: 80,
  description: 280,
  audience: 180,
  customTone: 120,
  valuesText: 240,
  avoidedPatternsText: 320,
  alignedExamplesText: 900,
  maxAlignedExamples: 3,
};

export const initialBrandCalibrationForm: BrandCalibrationFormState = {
  brandName: "",
  description: "",
  audience: "",
  selectedTone: [],
  customTone: "",
  valuesText: "",
  avoidedPatternsText: "",
  alignedExamplesText: "",
  channels: [],
};

export function createBrandCalibrationFormFromProfile(
  profile: BrandCalibration | null,
): BrandCalibrationFormState {
  if (!profile) {
    return initialBrandCalibrationForm;
  }

  const selectedTone = profile.voiceTone.filter((tone): tone is ToneOption =>
    TONE_OPTIONS.includes(tone as ToneOption),
  );
  const customTone = profile.voiceTone
    .filter((tone) => !TONE_OPTIONS.includes(tone as ToneOption))
    .join(", ");

  return {
    brandName: profile.brandName,
    description: profile.description,
    audience: profile.audience,
    selectedTone,
    customTone,
    valuesText: profile.values.join("\n"),
    avoidedPatternsText: profile.avoidedPatterns.join("\n"),
    alignedExamplesText: profile.alignedExamples.join("\n\n"),
    channels: profile.channels,
  };
}

export function validateBrandCalibrationForm(
  form: BrandCalibrationFormState,
): BrandCalibrationErrors {
  const errors: BrandCalibrationErrors = {};
  const values = normalizeList(form.valuesText);

  if (!form.brandName.trim()) {
    errors.brandName = "Inserisci il nome del brand.";
  } else if (form.brandName.trim().length > LIMITS.brandName) {
    errors.brandName = `Mantieni il nome entro ${LIMITS.brandName} caratteri.`;
  }

  if (!form.description.trim()) {
    errors.description = "Descrivi in breve cosa offre il brand.";
  } else if (form.description.trim().length > LIMITS.description) {
    errors.description = `Mantieni la descrizione entro ${LIMITS.description} caratteri.`;
  }

  if (!form.audience.trim()) {
    errors.audience = "Indica il pubblico principale.";
  } else if (form.audience.trim().length > LIMITS.audience) {
    errors.audience = `Mantieni il pubblico entro ${LIMITS.audience} caratteri.`;
  }

  if (form.selectedTone.length === 0 && !form.customTone.trim()) {
    errors.selectedTone = "Scegli almeno un tono o descrivilo in modo semplice.";
  } else if (form.customTone.trim().length > LIMITS.customTone) {
    errors.customTone = `Mantieni il tono personalizzato entro ${LIMITS.customTone} caratteri.`;
  }

  if (values.length === 0) {
    errors.valuesText = "Inserisci almeno un valore o principio.";
  } else if (form.valuesText.trim().length > LIMITS.valuesText) {
    errors.valuesText = `Mantieni i valori entro ${LIMITS.valuesText} caratteri.`;
  }

  if (form.avoidedPatternsText.trim().length > LIMITS.avoidedPatternsText) {
    errors.avoidedPatternsText = `Mantieni gli elementi da evitare entro ${LIMITS.avoidedPatternsText} caratteri.`;
  }

  const examples = normalizeExamples(form.alignedExamplesText);
  if (form.alignedExamplesText.trim().length > LIMITS.alignedExamplesText) {
    errors.alignedExamplesText = `Mantieni gli esempi entro ${LIMITS.alignedExamplesText} caratteri.`;
  } else if (examples.length > LIMITS.maxAlignedExamples) {
    errors.alignedExamplesText = `Inserisci al massimo ${LIMITS.maxAlignedExamples} esempi.`;
  }

  if (form.channels.length === 0) {
    errors.channels = "Seleziona almeno un canale principale.";
  }

  return errors;
}

export function isBrandCalibrationFormValid(form: BrandCalibrationFormState) {
  return Object.keys(validateBrandCalibrationForm(form)).length === 0;
}

export function createBrandCalibration(
  form: BrandCalibrationFormState,
  now = new Date(),
): BrandCalibration {
  const timestamp = now.toISOString();

  return {
    id: createSessionId("brand", now),
    brandName: form.brandName.trim(),
    description: form.description.trim(),
    audience: form.audience.trim(),
    voiceTone: uniqueList([...form.selectedTone, ...normalizeList(form.customTone)]),
    values: normalizeList(form.valuesText),
    avoidedPatterns: normalizeList(form.avoidedPatternsText),
    alignedExamples: normalizeExamples(form.alignedExamplesText),
    channels: uniqueList(form.channels),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function normalizeList(value: string): string[] {
  return uniqueList(
    value
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

function normalizeExamples(value: string): string[] {
  return uniqueList(
    value
      .split(/\n{2,}/)
      .flatMap((block) => block.split(/\n(?=\s*[-*]\s+)/))
      .map((item) => item.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean),
  );
}

function uniqueList<T extends string>(items: T[]): T[] {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function createSessionId(prefix: string, now: Date) {
  return `${prefix}-${now.getTime().toString(36)}`;
}
