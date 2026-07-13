import { useState } from "react";
import {
  createBrandCalibration,
  createBrandCalibrationFormFromProfile,
  initialBrandCalibrationForm,
  TONE_OPTIONS,
  validateBrandCalibrationForm,
  type BrandCalibrationErrors,
  type BrandCalibrationField,
  type BrandCalibrationFormState,
  type ToneOption,
} from "../calibration/brandCalibrationForm";
import { CHANNEL_LABELS, CHANNELS, type Channel } from "../domain/channels";
import type { BrandCalibration } from "../domain/types";

type Step = "intro" | "form" | "summary" | "complete";

type BrandCalibrationFlowProps = {
  initialProfile?: BrandCalibration | null;
  onComplete: (profile: BrandCalibration) => void;
};

export function BrandCalibrationFlow({ initialProfile = null, onComplete }: BrandCalibrationFlowProps) {
  const [step, setStep] = useState<Step>("intro");
  const [form, setForm] = useState<BrandCalibrationFormState>(() =>
    initialProfile ? createBrandCalibrationFormFromProfile(initialProfile) : initialBrandCalibrationForm,
  );
  const [errors, setErrors] = useState<BrandCalibrationErrors>({});
  const [profile, setProfile] = useState<BrandCalibration | null>(null);

  function updateField<Field extends BrandCalibrationField>(
    field: Field,
    value: BrandCalibrationFormState[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function toggleTone(tone: ToneOption) {
    updateField(
      "selectedTone",
      form.selectedTone.includes(tone)
        ? form.selectedTone.filter((item) => item !== tone)
        : [...form.selectedTone, tone],
    );
  }

  function toggleChannel(channel: Channel) {
    updateField(
      "channels",
      form.channels.includes(channel)
        ? form.channels.filter((item) => item !== channel)
        : [...form.channels, channel],
    );
  }

  function handleReview() {
    const validation = validateBrandCalibrationForm(form);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setProfile(createBrandCalibration(form));
    setStep("summary");
  }

  function handleConfirm() {
    const confirmedProfile = createBrandCalibration(form);
    setProfile(confirmedProfile);
    setStep("complete");
  }

  return (
    <section className="calibration-shell" aria-labelledby="calibration-title">
      {step === "intro" && (
        <div className="calibration-intro">
          <p className="eyebrow">Brand calibration</p>
          <h1 id="calibration-title">Prima definiamo lo standard da difendere.</h1>
          <p className="lede">
            Brand Guardian deve conoscere il minimo indispensabile del tuo brand prima di giudicare un contenuto. In questa versione i dati restano solo nella sessione corrente.
          </p>
          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={() => setStep("form")}>
              Calibra il Guardian
            </button>
            <p className="microcopy">
              Servono pochi campi: identita', pubblico, tono, principi e canali principali.
            </p>
          </div>
        </div>
      )}

      {step === "form" && (
        <form className="calibration-form" noValidate>
          <div className="form-heading">
            <p className="eyebrow">Standard del brand</p>
            <h1 id="calibration-title">Calibrazione essenziale</h1>
            <p>
              Compila solo cio' che serve al primo audit. Nessun dato viene salvato in modo permanente.
            </p>
          </div>

          <TextField
            id="brandName"
            label="Nome del brand"
            value={form.brandName}
            error={errors.brandName}
            maxLength={80}
            onChange={(value) => updateField("brandName", value)}
          />

          <TextAreaField
            id="description"
            label="Descrizione breve"
            hint="Cosa offre il brand, in poche righe."
            value={form.description}
            error={errors.description}
            maxLength={280}
            rows={3}
            onChange={(value) => updateField("description", value)}
          />

          <TextField
            id="audience"
            label="Pubblico principale"
            value={form.audience}
            error={errors.audience}
            maxLength={180}
            onChange={(value) => updateField("audience", value)}
          />

          <fieldset className="field-group">
            <legend>Tono di voce</legend>
            <p className="field-hint">Puoi scegliere piu' caratteristiche compatibili.</p>
            <div className="choice-grid">
              {TONE_OPTIONS.map((tone) => (
                <label key={tone} className="choice-pill">
                  <input
                    type="checkbox"
                    checked={form.selectedTone.includes(tone)}
                    onChange={() => toggleTone(tone)}
                  />
                  <span>{tone}</span>
                </label>
              ))}
            </div>
            {errors.selectedTone && <p className="field-error">{errors.selectedTone}</p>}
          </fieldset>

          <TextField
            id="customTone"
            label="Tono aggiuntivo"
            hint="Facoltativo, se manca una sfumatura importante."
            value={form.customTone}
            error={errors.customTone}
            maxLength={120}
            onChange={(value) => updateField("customTone", value)}
          />

          <TextAreaField
            id="valuesText"
            label="Valori o principi"
            hint="Separali con virgole o nuove righe. Almeno uno e' richiesto."
            value={form.valuesText}
            error={errors.valuesText}
            maxLength={240}
            rows={3}
            onChange={(value) => updateField("valuesText", value)}
          />

          <TextAreaField
            id="avoidedPatternsText"
            label="Parole, formule o stili da evitare"
            hint="Facoltativo. Servira' in futuro all'anti-slop validation."
            value={form.avoidedPatternsText}
            error={errors.avoidedPatternsText}
            maxLength={320}
            rows={3}
            onChange={(value) => updateField("avoidedPatternsText", value)}
          />

          <TextAreaField
            id="alignedExamplesText"
            label="Esempi di contenuti coerenti"
            hint="Facoltativo. Massimo tre esempi brevi, separati da una riga vuota."
            value={form.alignedExamplesText}
            error={errors.alignedExamplesText}
            maxLength={900}
            rows={5}
            onChange={(value) => updateField("alignedExamplesText", value)}
          />

          <fieldset className="field-group">
            <legend>Canali principali</legend>
            <p className="field-hint">Scegli dove il Guardian dovra' leggere il contenuto.</p>
            <div className="choice-grid">
              {CHANNELS.map((channel) => (
                <label key={channel} className="choice-pill">
                  <input
                    type="checkbox"
                    checked={form.channels.includes(channel)}
                    onChange={() => toggleChannel(channel)}
                  />
                  <span>{CHANNEL_LABELS[channel]}</span>
                </label>
              ))}
            </div>
            {errors.channels && <p className="field-error">{errors.channels}</p>}
          </fieldset>

          <div className="form-actions">
            <button className="secondary-action" type="button" onClick={() => setStep("intro")}>
              Indietro
            </button>
            <button className="primary-action" type="button" onClick={handleReview}>
              Rivedi profilo
            </button>
          </div>
        </form>
      )}

      {step === "summary" && profile && (
        <ProfileSummary profile={profile} onBack={() => setStep("form")} onConfirm={handleConfirm} />
      )}

      {step === "complete" && profile && (
        <div className="calibration-complete">
          <p className="eyebrow">Profilo pronto</p>
          <h1 id="calibration-title">Il Guardian e' calibrato.</h1>
          <p className="lede">
            Il Brand Profile di {profile.brandName} e' pronto per il primo controllo. In questa versione resta nella sessione corrente e non viene salvato in modo permanente.
          </p>
          <div className="status-panel" role="status">
            <strong>Prossimo passo:</strong> prepara il primo contenuto da controllare.
          </div>
          <div className="form-actions">
            <button className="primary-action" type="button" onClick={() => onComplete(profile)}>
              Inizia nuovo controllo
            </button>
            <button className="secondary-action" type="button" onClick={() => setStep("form")}>
              Modifica calibrazione
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  maxLength: number;
  onChange: (value: string) => void;
};

function TextField({ id, label, hint, value, error, maxLength, onChange }: TextFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint">{hint}</p>}
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

type TextAreaFieldProps = TextFieldProps & {
  rows: number;
};

function TextAreaField({
  id,
  label,
  hint,
  value,
  error,
  maxLength,
  rows,
  onChange,
}: TextAreaFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint">{hint}</p>}
      <textarea
        id={id}
        value={value}
        maxLength={maxLength}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

type ProfileSummaryProps = {
  profile: BrandCalibration;
  onBack: () => void;
  onConfirm: () => void;
};

function ProfileSummary({ profile, onBack, onConfirm }: ProfileSummaryProps) {
  return (
    <div className="profile-summary">
      <div className="form-heading">
        <p className="eyebrow">Riepilogo</p>
        <h1 id="calibration-title">Questo e' lo standard che difenderemo.</h1>
        <p>Controlla il profilo prima di confermare. Puoi tornare indietro e correggere.</p>
      </div>

      <dl className="summary-list">
        <SummaryItem label="Brand" value={profile.brandName} />
        <SummaryItem label="Descrizione" value={profile.description} />
        <SummaryItem label="Pubblico" value={profile.audience} />
        <SummaryItem label="Tono" value={profile.voiceTone.join(", ")} />
        <SummaryItem label="Valori" value={profile.values.join(", ")} />
        <SummaryItem
          label="Da evitare"
          value={profile.avoidedPatterns.length > 0 ? profile.avoidedPatterns.join(", ") : "Nessun elemento indicato"}
        />
        <SummaryItem
          label="Esempi coerenti"
          value={profile.alignedExamples.length > 0 ? profile.alignedExamples.join(" / ") : "Nessun esempio indicato"}
        />
        <SummaryItem
          label="Canali"
          value={profile.channels.map((channel) => CHANNEL_LABELS[channel]).join(", ")}
        />
      </dl>

      <div className="form-actions">
        <button className="secondary-action" type="button" onClick={onBack}>
          Correggi
        </button>
        <button className="primary-action" type="button" onClick={onConfirm}>
          Conferma Brand Profile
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
