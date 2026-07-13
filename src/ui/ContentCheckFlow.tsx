import { useState } from "react";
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
} from "../domain/types";

type Step = "form" | "summary" | "complete";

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

  if (!calibration) {
    return (
      <section className="calibration-complete" aria-labelledby="missing-profile-title">
        <p className="eyebrow">Profilo mancante</p>
        <h1 id="missing-profile-title">Prima serve una calibrazione.</h1>
        <p className="lede">
          Brand Guardian non puo' preparare un controllo senza sapere quale standard di brand deve difendere.
        </p>
        <div className="form-actions">
          <button className="primary-action" type="button" onClick={onEditCalibration}>
            Torna alla calibrazione
          </button>
        </div>
      </section>
    );
  }

  function updateField<Field extends ContentCheckField>(
    field: Field,
    value: ContentCheckFormState[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleReview() {
    const validation = validateContentCheckForm(form);
    setErrors(validation);

    if (Object.keys(validation).length > 0 || !calibration) {
      return;
    }

    setCheck(createContentCheck(form, calibration));
    setStep("summary");
  }

  function handleConfirm() {
    if (!check) {
      return;
    }

    onComplete(check);
    setStep("complete");
  }

  const orderedChannels = getOrderedChannels(calibration.channels);
  const characterCount = form.content.length;

  return (
    <section className="calibration-shell" aria-labelledby="content-check-title">
      {step === "form" && (
        <form className="calibration-form" noValidate>
          <div className="form-heading">
            <p className="eyebrow">Nuovo controllo</p>
            <h1 id="content-check-title">Prepara il contenuto da valutare.</h1>
            <p>
              Inserisci il testo, scegli canale e obiettivo. I dati restano nella sessione corrente e non vengono salvati o inviati a servizi esterni.
            </p>
          </div>

          <div className="status-panel">
            <strong>Brand Profile attivo:</strong> {calibration.brandName}
          </div>

          <div className="field">
            <label htmlFor="content">Contenuto testuale</label>
            <p className="field-hint">Incolla il contenuto da controllare. Nessuna analisi viene avviata in questo Sprint.</p>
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
            <legend>Canale</legend>
            <p className="field-hint">I canali scelti nel Brand Profile sono mostrati per primi.</p>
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
              Modifica Brand Profile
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
          calibration={calibration}
          onBack={() => setStep("form")}
          onConfirm={handleConfirm}
        />
      )}

      {step === "complete" && check && (
        <div className="calibration-complete">
          <p className="eyebrow">Controllo pronto</p>
          <h1 id="content-check-title">Il contenuto e' pronto per l'analisi futura.</h1>
          <p className="lede">
            Brand Profile e Content Check sono collegati. Non e' stata generata nessuna review, nessuno score e nessun verdetto.
          </p>
          <div className="status-panel" role="status">
            <strong>Preparato per:</strong> {CHANNEL_LABELS[check.channel]} - {CONTENT_OBJECTIVE_LABELS[check.objective]}
          </div>
          <div className="form-actions">
            <button className="secondary-action" type="button" onClick={() => setStep("form")}>
              Modifica controllo
            </button>
            <button className="secondary-action" type="button" onClick={onEditCalibration}>
              Torna alla calibrazione
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

type ContentCheckSummaryProps = {
  check: ContentCheck;
  calibration: BrandCalibration;
  onBack: () => void;
  onConfirm: () => void;
};

function ContentCheckSummary({
  check,
  calibration,
  onBack,
  onConfirm,
}: ContentCheckSummaryProps) {
  return (
    <div className="profile-summary">
      <div className="form-heading">
        <p className="eyebrow">Riepilogo controllo</p>
        <h1 id="content-check-title">Controlla i dati prima dell'analisi.</h1>
        <p>Questo e' solo il pacchetto di input. La revisione arrivera' in uno Sprint successivo.</p>
      </div>

      <dl className="summary-list">
        <SummaryItem label="Brand Profile" value={calibration.brandName} />
        <SummaryItem label="Canale" value={CHANNEL_LABELS[check.channel]} />
        <SummaryItem label="Obiettivo" value={CONTENT_OBJECTIVE_LABELS[check.objective]} />
        <SummaryItem label="Contenuto" value={check.content} />
      </dl>

      <div className="form-actions">
        <button className="secondary-action" type="button" onClick={onBack}>
          Correggi controllo
        </button>
        <button className="primary-action" type="button" onClick={onConfirm}>
          Conferma Content Check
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
