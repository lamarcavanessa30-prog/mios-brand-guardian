import type { AuditDimension, ReviewFinding, ReviewResult, Severity } from "../domain/types";
import { VERDICT_LABELS } from "../domain/verdicts";

export type GuardianReportMode = "contextual" | "fallback";

type GuardianReportProps = {
  result: ReviewResult;
  mode: GuardianReportMode;
  onCheckAnother: () => void;
};

export function GuardianReport({ result, mode, onCheckAnother }: GuardianReportProps) {
  const primaryFinding = result.mainFinding;
  const verdictTone = VERDICT_TONES[result.verdict];

  return (
    <article className="guardian-report" aria-labelledby="guardian-report-title">
      <header className="report-hero">
        <p className="eyebrow">Guardian Report</p>
        <div className="report-verdict-row">
          <div>
            <h1 id="guardian-report-title">{VERDICT_LABELS[result.verdict]}</h1>
            <p className="report-verdict-copy">{verdictTone}</p>
          </div>
          <div className="report-score" aria-label={`Score complessivo ${result.score.value} su 100`}>
            <strong>{result.score.value}</strong>
            <span>/100</span>
          </div>
        </div>
        <p className="report-main-reason">{createEditorialReason(result, primaryFinding)}</p>
      </header>

      <section className="report-section" aria-labelledby="report-score-title">
        <div className="report-section-heading">
          <p className="eyebrow">Score</p>
          <h2 id="report-score-title">Dove il contenuto tiene, dove cede.</h2>
        </div>
        <div className="report-dimension-grid">
          {DIMENSIONS.map((dimension) => {
            const dimensionScore = result.dimensionScores.find(
              (score) => score.dimension === dimension.id,
            );

            return (
              <div className="report-dimension-card" key={dimension.id}>
                <span>{dimension.label}</span>
                <strong>{dimensionScore?.score.value ?? 100}</strong>
                <small>{dimensionScore?.score.label ?? "Solido"}</small>
              </div>
            );
          })}
        </div>
      </section>

      <section className="report-section" aria-labelledby="report-findings-title">
        <div className="report-section-heading">
          <p className="eyebrow">Problemi da correggere</p>
          <h2 id="report-findings-title">{createProblemsTitle(result.findings)}</h2>
        </div>
        <FindingGroups findings={result.findings} />
      </section>

      <section className="report-note" aria-label="Nota sul metodo">
        {mode === "contextual"
          ? "Risultato basato su controlli locali e analisi contestuale del contenuto. Il verdetto supporta la revisione, ma la decisione finale resta all'utente."
          : "Analisi contestuale AI non disponibile: questo verdetto usa i controlli locali. La decisione finale resta all'utente."}
      </section>

      <div className="report-actions">
        <button className="primary-action" type="button" onClick={onCheckAnother}>
          Controlla un altro contenuto
        </button>
      </div>
    </article>
  );
}

function FindingGroups({ findings }: { findings: ReviewFinding[] }) {
  if (findings.length === 0) {
    return (
      <div className="report-empty">
        Nessun blocco evidente rilevato. Prima di pubblicare, resta comunque utile una lettura umana finale su tono, contesto e accuratezza.
      </div>
    );
  }

  return (
    <div className="report-finding-groups">
      {DIMENSIONS.map((dimension) => {
        const dimensionFindings = findings.filter((finding) => finding.dimension === dimension.id);

        if (dimensionFindings.length === 0) {
          return null;
        }

        return (
          <section className="report-finding-group" key={dimension.id}>
            <h3>{dimension.label}</h3>
            <div className="report-finding-list">
              {dimensionFindings.map((finding) => (
                <article className="report-finding-card" key={finding.id}>
                  <div className="report-finding-card-header">
                    <span className={`severity-badge severity-${finding.severity}`}>
                      {SEVERITY_LABELS[finding.severity]}
                    </span>
                    <h4>{finding.title}</h4>
                  </div>
                  <p>{finding.description}</p>
                  <div className="report-evidence">
                    <strong>Evidence</strong>
                    <span>{shorten(finding.evidence.excerpt, 180)}</span>
                    <small>{finding.evidence.reason}</small>
                  </div>
                  <div className="report-fix">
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

function createEditorialReason(result: ReviewResult, primaryFinding?: ReviewFinding) {
  if (!primaryFinding) {
    return "Il contenuto non mostra blocchi evidenti nei controlli disponibili. Puoi pubblicarlo dopo una normale revisione editoriale finale.";
  }

  if (result.verdict === "do_not_publish") {
    return `Non pubblicare ora: il problema dominante e' "${primaryFinding.title}". Correggilo prima di far uscire il contenuto.`;
  }

  if (result.verdict === "rewrite") {
    return `Il contenuto va ripensato: il punto piu' debole e' "${primaryFinding.title}". Una correzione superficiale rischia di non bastare.`;
  }

  return `Puoi migliorarlo prima di uscire: il punto da sistemare per primo e' "${primaryFinding.title}".`;
}

function createProblemsTitle(findings: ReviewFinding[]) {
  if (findings.length === 0) {
    return "Nessun blocco evidente.";
  }

  if (findings.length === 1) {
    return "1 problema rilevato.";
  }

  return `${findings.length} problemi rilevati.`;
}

function shorten(value: string, limit: number) {
  if (value.length <= limit) {
    return value;
  }

  return `${value.slice(0, limit - 1).trim()}...`;
}

const DIMENSIONS: Array<{ id: AuditDimension; label: string }> = [
  { id: "brand_consistency", label: "Brand consistency" },
  { id: "anti_slop", label: "Anti-slop" },
  { id: "preflight_quality", label: "Pre-flight quality" },
];

const SEVERITY_LABELS: Record<Severity, string> = {
  low: "Bassa",
  medium: "Media",
  high: "Alta",
  critical: "Critica",
};

const VERDICT_TONES: Record<ReviewResult["verdict"], string> = {
  publish: "Non emergono blocchi evidenti. Il contenuto puo' uscire con una revisione finale umana.",
  improve_before_publishing:
    "La direzione e' valida, ma ci sono punti da correggere prima della pubblicazione.",
  rewrite: "La struttura o il messaggio non sono abbastanza solidi. Serve una riscrittura mirata.",
  do_not_publish: "Il contenuto rischia di indebolire il brand. Non pubblicarlo in questa forma.",
};
