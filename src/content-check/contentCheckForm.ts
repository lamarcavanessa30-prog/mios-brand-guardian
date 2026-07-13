import type { Channel } from "../domain/channels";
import type { BrandCalibration, ContentCheck, ContentObjective } from "../domain/types";

export type ContentCheckFormState = {
  content: string;
  channel: Channel | "";
  objective: ContentObjective | "";
};

export type ContentCheckField = keyof ContentCheckFormState;

export type ContentCheckErrors = Partial<Record<ContentCheckField, string>>;

export const CONTENT_LIMIT = 5000;

export const initialContentCheckForm: ContentCheckFormState = {
  content: "",
  channel: "",
  objective: "",
};

export function createInitialContentCheckForm(
  calibration: BrandCalibration | null,
): ContentCheckFormState {
  return {
    ...initialContentCheckForm,
    channel: calibration?.channels[0] ?? "",
  };
}

export function validateContentCheckForm(form: ContentCheckFormState): ContentCheckErrors {
  const errors: ContentCheckErrors = {};
  const content = form.content.trim();

  if (!content) {
    errors.content = "Inserisci il contenuto da controllare.";
  } else if (content.length > CONTENT_LIMIT) {
    errors.content = `Mantieni il contenuto entro ${CONTENT_LIMIT} caratteri.`;
  }

  if (!form.channel) {
    errors.channel = "Seleziona un canale.";
  }

  if (!form.objective) {
    errors.objective = "Seleziona un obiettivo.";
  }

  return errors;
}

export function createContentCheck(
  form: ContentCheckFormState,
  calibration: BrandCalibration,
  now = new Date(),
): ContentCheck {
  const timestamp = now.toISOString();

  if (!form.channel || !form.objective) {
    throw new Error("Content check non valido.");
  }

  return {
    id: createSessionId("check", now),
    brandCalibrationId: calibration.id,
    content: form.content.trim(),
    channel: form.channel,
    objective: form.objective,
    createdAt: timestamp,
  };
}

function createSessionId(prefix: string, now: Date) {
  return `${prefix}-${now.getTime().toString(36)}`;
}
