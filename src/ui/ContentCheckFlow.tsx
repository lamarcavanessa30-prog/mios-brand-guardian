import { useState } from "react";
import { callAiReviewEndpoint } from "../ai-review/callAiReviewEndpoint";
import { mergeReviewFindings } from "../ai-review/mergeReviewFindings";
import {
  CONTENT_LIMIT,
  createContentCheck,
  createInitialContentCheckForm,
  validateContentCheckForm,
  type ContentCheckErrors,
  type ContentCheckField,
  type ContentCheckFormState,
} from "../content-check/contentCheckForm";
import { CHANNEL_LABELS, CHANNELS, type Channel } from "../domain/channels";
import {
  CONTENT_OBJECTIVE_LABELS,
  CONTENT_OBJECTIVES,
  type BrandCalibration,
  type ContentCheck,
  type ReviewResult,
} from "../domain/types";
import { buildReviewResult } from "../review/buildReviewResult";
import { runDeterministicReview } from "../review/runDeterministicReview";
import { GuardianReport } from "./GuardianReport";

type Step = "form" | "summary" | "complete";
type AiReviewStatus = "idle" | "included" | "fallback";

type ContentCheckFlowProps = {
  calibration: BrandCalibration | null;
  onEditCalibration: () => void;
  onComplete: (check: ContentCheck) => void;
};

export function ContentCheckFlow({
  calibration,
  onEditCalibration,
  onComplete,
}: ContentCheckFlowProps) {
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<ContentCheckFormState>(() =>
    createInitialContentCheckForm(calibration),
  );
  const [errors, setErrors] = useState<ContentCheckErrors>({});
  const [check, setCheck] = useState<ContentCheck | null>(null);
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [isAiReviewPending, setIsAiReviewPending] = useState(false);
  const [aiReviewStatus, setAiReviewStatus] = useState<AiReviewStatus>("idle");

  if (!calibration) {
    return (
      <section className="calibration-complete" aria-labelledby="missing-profile-title">
        <p className="eyebrow">Profilo mancante</p>
        <h1 id="missing-profile-title">Prima serve una calibrazione.</h1>
        <p className="lede">
          Brand Guardian non puo' preparare un controllo senza sapere quale standard deve difendere.
        </p>
        <div className="form-actions">
          <button className="primary-action" type="button" onClick={onEditCalibration}>
            Torna alla calibrazione
          </button>
        </div>
      </section>
    );
  }

  const activeCalibration = calibration;

  function updateField<Field extends ContentCheckField>(
    field: Field,
    value: ContentCheckFormState[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setReviewResult(null);
    setAiReviewStatus("idle");
  }

  function handleReview() {
    const validation = validateContentCheckForm(form);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setCheck(createContentCheck(form, activeCalibration));
    setStep("summary");
  }

  async function handleConfirm() {
    if (!check) {
      return;
    }

    setIsAiReviewPending(true);
    setAiReviewStatus("idle");

    const deterministicFindings = runDeterministicReview(activeCalibration, check);
    const aiReview = await callAiReviewEndpoint({
      calibration: activeCalibration,
      check,
      deterministicFindings,
      language: "unknown",
    });
    const nextFindings = aiReview.ok
      ? mergeReviewFindings(deterministicFindings, aiReview.findings)
      : deterministicFindings;
    const nextReviewResult = buildReviewResult(activeCalibration, check, nextFindings);

    setReviewResult(nextReviewResult);
    setAiReviewStatus(aiReview.ok ? "included" : "fallback");
    setIsAiReviewPending(false);
    onComplete(check);
    setStep("complete");
  }

  const orderedChannels = getOrderedChannels(activeCalibration.channels);
  const characterCount = form.content.length;

  return (
    <section className="calibration-shell" aria-labelledby="content-check-title">
      {step === "form" && (
        <form className="calibration-form" noValidate>
          <div className="form-heading">
            <p className="eyebrow">Nuovo controllo</p>
            <h1 id="content-check-title">Prepara il contenuto da valutare.</h1>
            <p>
              Inserisci il testo, scegli canale e obiettivo. I dati restano nella sessione corrente e l'eventuale analisi AI passa solo da endpoint server-side.
            </p>
          </div>

          <div className="status-panel">
            <strong>Standard attivo:</strong> {activeCalibration.brandName}
          </div>

          <div className="field">
            <label htmlFor="content">Contenuto testuale</label>
            <p className="field-hint">Incolla il contenuto da controllare. I controlli locali partono sempre prima dell'eventuale analisi AI.</p>
            <textarea
              id="content"
              value={form.content}
              maxLength={CONTENT_LIMIT + 1}
              rows={9}
              aria-invalid={Boolean(errors.content)}
              aria-describedby={errors.content ? "content-error content-counter" : "content-counter"}
              onChange={(event) => updateField("content", event.target.value)}
            />
            <p className="field-hint" id="content-counter">
              {characterCount}/{CONTENT_LIMIT} caratteri
            </p>
            {errors.content && (
              <p className="field-error" id="content-error">
                {errors.content}
              </p>
            )}
          </div>

          <fieldset className="field-group">
            <legend>Dove pubblicherai questo contenuto?</legend>
            <p className="field-hint">La calibrazione definisce lo standard. Qui scegli il contesto di pubblicazione.</p>
            <div className="choice-grid">
              {orderedChannels.map((channel) => (
                <label key={channel} className="choice-pill">
                  <input
                    type="radio"
                    name="channel"
                    checked={form.channel === channel}
                    onChange={() => updateField("channel", channel)}
                  />
                  <span>{CHANNEL_LABELS[channel]}</span>
                </label>
              ))}
            </div>
            {errors.channel && <p className="field-error">{errors.channel}</p>}
          </fieldset>

          <fieldset className="field-group">
            <legend>Obiettivo</legend>
            <p className="field-hint">Scegli cosa dovrebbe ottenere questo contenuto.</p>
            <div className="choice-grid">
              {CONTENT_OBJECTIVES.map((objective) => (
                <label key={objective} className="choice-pill">
                  <input
                    type="radio"
                    name="objective"
                    checked={form.objective === objective}
                    onChange={() => updateField("objective", objective)}
                  />
                  <span>{CONTENT_OBJECTIVE_LABELS[objective]}</span>
                </label>
              ))}
            </div>
            {errors.objective && <p className="field-error">{errors.objective}</p>}
          </fieldset>

          <div className="form-actions">
            <button className="secondary-action" type="button" onClick={onEditCalibration}>
              Modifica calibrazione
            </button>
            <button className="primary-action" type="button" onClick={handleReview}>
              Rivedi controllo
            </button>
          </div>
        </form>
      )}

      {step === "summary" && check && (
        <ContentCheckSummary
          check={check}
          calibration={activeCalibration}
          onBack={() => setStep("form")}
          onConfirm={handleConfirm}
          isPending={isAiReviewPending}
        />
      )}

      {step === "complete" && check && reviewResult && (
        <GuardianReport
          result={reviewResult}
          mode={aiReviewStatus === "included" ? "contextual" : "fallback"}
          onCheckAnother={() => {
            setReviewResult(null);
            setAiReviewStatus("idle");
            setStep("form");
          }}
        />
      )}
    </section>
  );
}

type ContentCheckSummaryProps = {
  check: ContentCheck;
  calibration: BrandCalibration;
  onBack: () => void;
  onConfirm: () => void;
  isPending: boolean;
};

function ContentCheckSummary({
  check,
  calibration,
  onBack,
  onConfirm,
  isPending,
}: ContentCheckSummaryProps) {
  return (
    <div className="profile-summary">
      <div className="form-heading">
        <p className="eyebrow">Riepilogo controllo</p>
        <h1 id="content-check-title">Controlla i dati prima dell'analisi.</h1>
        <p>Brand Guardian eseguira' prima i controlli locali e poi, se disponibile, l'analisi contestuale AI lato server.</p>
      </div>

      <dl className="summary-list">
        <SummaryItem label="Standard" value={calibration.brandName} />
        <SummaryItem label="Canale" value={CHANNEL_LABELS[check.channel]} />
        <SummaryItem label="Obiettivo" value={CONTENT_OBJECTIVE_LABELS[check.objective]} />
        <SummaryItem label="Contenuto" value={check.content} />
      </dl>

      <div className="form-actions">
        <button className="secondary-action" type="button" onClick={onBack} disabled={isPending}>
          Correggi controllo
        </button>
        <button className="primary-action" type="button" onClick={onConfirm} disabled={isPending}>
          {isPending ? "Analisi in corso..." : "Conferma Content Check"}
        </button>
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="summary-item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function getOrderedChannels(profileChannels: Channel[]) {
  return [
    ...profileChannels,
    ...CHANNELS.filter((channel) => !profileChannels.includes(channel)),
  ];
}
