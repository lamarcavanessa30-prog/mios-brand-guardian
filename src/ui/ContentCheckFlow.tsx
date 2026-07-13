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
  type AuditDimension,
  type ReviewFinding,
  type ReviewResult,
  type Severity,
} from "../domain/types";
import { VERDICT_LABELS } from "../domain/verdicts";
import { buildReviewResult } from "../review/buildReviewResult";
import { runDeterministicReview } from "../review/runDeterministicReview";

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
  const [findings, setFindings] = useState<ReviewFinding[]>([]);
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);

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

  const activeCalibration = calibration;

  function updateField<Field extends ContentCheckField>(
    field: Field,
    value: ContentCheckFormState[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setReviewResult(null);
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

  function handleConfirm() {
    if (!check) {
      return;
    }

    const nextFindings = runDeterministicReview(activeCalibration, check);
    const nextReviewResult = buildReviewResult(activeCalibration, check, nextFindings);

    setFindings(nextFindings);
    setReviewResult(nextReviewResult);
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
              Inserisci il testo, scegli canale e obiettivo. I dati restano nella sessione corrente e non vengono salvati o inviati a servizi esterni.
            </p>
          </div>

          <div className="status-panel">
            <strong>Brand Profile attivo:</strong> {activeCalibration.brandName}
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
          calibration={activeCalibration}
          onBack={() => setStep("form")}
          onConfirm={handleConfirm}
        />
      )}

      {step === "complete" && check && (
        <div className="calibration-complete">
          <p className="eyebrow">Controlli preliminari</p>
          <h1 id="content-check-title">Controlli locali completati.</h1>
          <p className="lede">
            Brand Profile e Content Check sono collegati. L'analisi AI non e' ancora attiva: qui vedi solo controlli deterministici locali.
          </p>
          <div className="status-panel" role="status">
            <strong>Preparato per:</strong> {CHANNEL_LABELS[check.channel]} - {CONTENT_OBJECTIVE_LABELS[check.objective]}
          </div>
          {reviewResult && <PreliminaryScoreSummary result={reviewResult} />}
          <PreliminaryFindings findings={findings} />
          <div className="form-actions">
            <button
              className="secondary-action"
              type="button"
              onClick={() => {
                setReviewResult(null);
                setFindings([]);
                setStep("form");
              }}
            >
              Modifica e riesegui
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

function PreliminaryScoreSummary({ result }: { result: ReviewResult }) {
  return (
    <section className="score-panel" aria-labelledby="score-title">
      <div className="score-header">
        <div>
          <p className="eyebrow">Verdetto preliminare</p>
          <h2 id="score-title">{VERDICT_LABELS[result.verdict]}</h2>
        </div>
        <div className="overall-score" aria-label={`Score complessivo ${result.score.value} su 100`}>
          <strong>{result.score.value}</strong>
          <span>/100</span>
        </div>
      </div>
      <p className="score-note">
        Verdetto basato sui controlli preliminari locali. L'analisi contestuale completa verra' aggiunta successivamente.
      </p>
      {result.verdict === "publish" && (
        <p className="score-note">
          Pubblica significa che i controlli locali non hanno rilevato blocchi evidenti, non una garanzia di risultato o perfezione.
        </p>
      )}
      <p className="main-reason">{result.mainReason}</p>
      <div className="dimension-score-grid">
        {result.dimensionScores.map((dimensionScore) => (
          <div className="dimension-score-card" key={dimensionScore.dimension}>
            <span>{DIMENSION_LABELS[dimensionScore.dimension]}</span>
            <strong>{dimensionScore.score.value}</strong>
            <small>{dimensionScore.score.label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function PreliminaryFindings({ findings }: { findings: ReviewFinding[] }) {
  if (findings.length === 0) {
    return (
      <div className="findings-empty">
        Nessun problema rilevato dai controlli locali. L'analisi contestuale completa non e' ancora stata eseguita.
      </div>
    );
  }

  return (
    <div className="findings-panel" aria-label="Controlli preliminari">
      {DIMENSIONS.map((dimension) => {
        const dimensionFindings = findings.filter((finding) => finding.dimension === dimension.id);
        if (dimensionFindings.length === 0) {
          return null;
        }

        return (
          <section className="finding-group" key={dimension.id} aria-labelledby={`${dimension.id}-title`}>
            <h2 id={`${dimension.id}-title`}>{dimension.label}</h2>
            <div className="finding-list">
              {dimensionFindings.map((finding) => (
                <article className="finding-card" key={finding.id}>
                  <div className="finding-card-header">
                    <span className={`severity-badge severity-${finding.severity}`}>
                      {SEVERITY_LABELS[finding.severity]}
                    </span>
                    <h3>{finding.title}</h3>
                  </div>
                  <p>{finding.description}</p>
                  <div className="evidence-box">
                    <strong>Evidence:</strong> “{finding.evidence.excerpt}”
                    <span>{finding.evidence.reason}</span>
                  </div>
                  <div className="fix-box">
                    <strong>{finding.fix.title}</strong>
                    <span>{finding.fix.description}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function getOrderedChannels(profileChannels: Channel[]) {
  return [
    ...profileChannels,
    ...CHANNELS.filter((channel) => !profileChannels.includes(channel)),
  ];
}

const DIMENSIONS: Array<{ id: AuditDimension; label: string }> = [
  { id: "brand_consistency", label: "Brand consistency" },
  { id: "anti_slop", label: "Anti-slop validation" },
  { id: "preflight_quality", label: "Pre-flight content quality" },
];

const DIMENSION_LABELS: Record<AuditDimension, string> = {
  brand_consistency: "Brand consistency",
  anti_slop: "Anti-slop",
  preflight_quality: "Pre-flight",
};

const SEVERITY_LABELS: Record<Severity, string> = {
  low: "Bassa",
  medium: "Media",
  high: "Alta",
  critical: "Critica",
};
