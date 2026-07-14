import { useState } from "react";
import {
  createBrandCalibration,
  createBrandCalibrationFormFromProfile,
  initialBrandCalibrationForm,
  validateBrandCalibrationForm,
  type BrandCalibrationErrors,
  type BrandCalibrationField,
  type BrandCalibrationFormState,
} from "../calibration/brandCalibrationForm";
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
    onComplete(confirmedProfile);
  }

  return (
    <section className="calibration-shell" aria-labelledby="calibration-title">
      {step === "intro" && (
        <div className="calibration-intro">
          <p className="eyebrow">Brand calibration</p>
          <h1 id="calibration-title">Prima definiamo lo standard da difendere.</h1>
          <p className="lede">
            Non stai compilando un profilo. Stai insegnando al Guardian cosa non deve lasciarti pubblicare.
          </p>
          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={() => setStep("form")}>
              Calibra il Guardian
            </button>
            <p className="microcopy">
              Quattro risposte rapide: offerta, pubblico, percezione desiderata e confini da non superare.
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
              Rispondi come parleresti a un revisore severo. Servono solo i criteri minimi per giudicare il primo contenuto.
            </p>
          </div>

          <TextAreaField
            id="description"
            label="Quando pubblichi, cosa stai cercando di vendere, promuovere o rappresentare?"
            hint="Una risposta concreta basta. Non serve una descrizione aziendale completa."
            value={form.description}
            error={errors.description}
            maxLength={280}
            rows={4}
            onChange={(value) => updateField("description", value)}
          />

          <TextField
            id="audience"
            label="Chi deve sentirsi chiamato in causa dai tuoi contenuti?"
            value={form.audience}
            error={errors.audience}
            maxLength={180}
            onChange={(value) => updateField("audience", value)}
          />

          <TextAreaField
            id="customTone"
            label="Dopo averti letto, come vuoi essere percepito?"
            hint="Esempio: diretto, competente, concreto, non aggressivo."
            value={form.customTone}
            error={errors.customTone}
            maxLength={120}
            rows={3}
            onChange={(value) => updateField("customTone", value)}
          />

          <TextAreaField
            id="avoidedPatternsText"
            label="Cosa non vuoi mai sembrare nei tuoi contenuti?"
            hint="Indica parole, formule o stili da bloccare. Puoi separarli con virgole o andare a capo."
            value={form.avoidedPatternsText}
            error={errors.avoidedPatternsText}
            maxLength={320}
            rows={3}
            onChange={(value) => updateField("avoidedPatternsText", value)}
          />

          <div className="form-actions">
            <button className="secondary-action" type="button" onClick={() => setStep("intro")}>
              Indietro
            </button>
            <button className="primary-action" type="button" onClick={handleReview}>
              Rivedi standard
            </button>
          </div>
        </form>
      )}

      {step === "summary" && profile && (
        <ProfileSummary profile={profile} onBack={() => setStep("form")} onConfirm={handleConfirm} />
      )}

      {step === "complete" && profile && (
        <div className="calibration-complete">
          <p className="eyebrow">Standard pronto</p>
          <h1 id="calibration-title">Il Guardian e' calibrato.</h1>
          <p className="lede">
            Lo standard e' pronto per il primo controllo. In questa versione resta nella sessione corrente e non viene salvato in modo permanente.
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
        <p>Controlla la taratura prima di confermare. Puoi tornare indietro e correggere.</p>
      </div>

      <dl className="summary-list">
        <SummaryItem label="Cosa difendere" value={profile.description} />
        <SummaryItem label="Chi deve sentirsi chiamato in causa" value={profile.audience} />
        <SummaryItem label="Percezione desiderata" value={profile.voiceTone.join(", ")} />
        <SummaryItem
          label="Cosa bloccare"
          value={profile.avoidedPatterns.length > 0 ? profile.avoidedPatterns.join(", ") : "Nessun elemento indicato"}
        />
      </dl>

      <div className="form-actions">
        <button className="secondary-action" type="button" onClick={onBack}>
          Correggi
        </button>
        <button className="primary-action" type="button" onClick={onConfirm}>
          Conferma standard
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
