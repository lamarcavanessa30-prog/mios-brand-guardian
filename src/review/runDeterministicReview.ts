import type {
  AuditDimension,
  BrandCalibration,
  ContentCheck,
  Fix,
  ReviewFinding,
  Severity,
} from "../domain/types";
import { ANTI_SLOP_RULES, CTA_REQUIRED_OBJECTIVES, PLACEHOLDER_PATTERNS } from "./reviewRules";

type FindingInput = Omit<ReviewFinding, "id"> & {
  key: string;
};

export function runDeterministicReview(
  calibration: BrandCalibration,
  check: ContentCheck,
): ReviewFinding[] {
  return dedupeFindings([
    ...runBrandConsistencyRules(calibration, check),
    ...runAntiSlopRules(check),
    ...runPreflightRules(check),
  ]);
}

function runBrandConsistencyRules(
  calibration: BrandCalibration,
  check: ContentCheck,
): FindingInput[] {
  return calibration.avoidedPatterns.flatMap((pattern) => {
    const match = findCaseInsensitive(check.content, pattern);
    if (!match) {
      return [];
    }

    return [
      createFinding({
        key: `brand-avoid-${normalizeKey(pattern)}`,
        dimension: "brand_consistency",
        severity: "high",
        title: "Elemento vietato dal Brand Profile",
        description: "Il contenuto usa una parola, formula o stile che il Brand Profile ha indicato come da evitare.",
        excerpt: match,
        reason: `Trovato elemento da evitare: "${pattern}".`,
        fix: {
          id: `fix-brand-avoid-${normalizeKey(pattern)}`,
          title: "Rimuovi o sostituisci l'elemento",
          description: "Sostituiscilo con una formulazione coerente con lo standard del brand.",
        },
      }),
    ];
  });
}

function runAntiSlopRules(check: ContentCheck): FindingInput[] {
  const findings = ANTI_SLOP_RULES.flatMap((rule) => {
    const match = findCaseInsensitive(check.content, rule.pattern);
    if (!match) {
      return [];
    }

    return [
      createFinding({
        key: `anti-slop-${rule.id}`,
        dimension: rule.dimension,
        severity: rule.severity,
        title: rule.title,
        description: rule.description,
        excerpt: match,
        reason: `Rilevata formula: "${rule.pattern}".`,
        fix: {
          id: `fix-${rule.id}`,
          title: rule.fixTitle,
          description: rule.fixDescription,
        },
      }),
    ];
  });

  const repeatedPunctuation = check.content.match(/[!?]{3,}/);
  if (repeatedPunctuation) {
    findings.push(
      createFinding({
        key: "anti-slop-repeated-punctuation",
        dimension: "anti_slop",
        severity: "medium",
        title: "Punteggiatura enfatica ripetuta",
        description: "L'enfasi grafica puo' far percepire il testo come meno professionale o piu' promozionale.",
        excerpt: repeatedPunctuation[0],
        reason: "Sono presenti tre o piu' punti esclamativi o interrogativi consecutivi.",
        fix: {
          id: "fix-repeated-punctuation",
          title: "Riduci l'enfasi",
          description: "Mantieni una sola punteggiatura forte e lascia che sia il contenuto a sostenere il messaggio.",
        },
      }),
    );
  }

  const uppercaseExcerpt = findUppercaseExcess(check.content);
  if (uppercaseExcerpt) {
    findings.push(
      createFinding({
        key: "anti-slop-uppercase-excess",
        dimension: "anti_slop",
        severity: "medium",
        title: "Uso eccessivo di maiuscole",
        description: "Le maiuscole prolungate possono sembrare urgenza artificiale o tono pubblicitario aggressivo.",
        excerpt: uppercaseExcerpt,
        reason: "Rilevata una sequenza lunga in maiuscolo.",
        fix: {
          id: "fix-uppercase-excess",
          title: "Normalizza il tono",
          description: "Usa maiuscole solo dove servono davvero e affida l'urgenza alla frase, non alla grafica.",
        },
      }),
    );
  }

  return findings;
}

function runPreflightRules(check: ContentCheck): FindingInput[] {
  const findings: FindingInput[] = [];
  const content = check.content.trim();

  if (content.length < 40) {
    findings.push(
      createFinding({
        key: "preflight-too-short",
        dimension: "preflight_quality",
        severity: "medium",
        title: "Contenuto troppo breve per un controllo utile",
        description: "Il testo contiene pochi elementi verificabili dai controlli locali.",
        excerpt: content || "(vuoto)",
        reason: "Il contenuto normalizzato contiene meno di 40 caratteri.",
        fix: {
          id: "fix-too-short",
          title: "Aggiungi contesto minimo",
          description: "Inserisci almeno il messaggio principale e il punto che vuoi far ricordare.",
        },
      }),
    );
  }

  PLACEHOLDER_PATTERNS.forEach((pattern) => {
    const match = findCaseInsensitive(content, pattern);
    if (!match) {
      return;
    }

    findings.push(
      createFinding({
        key: `preflight-placeholder-${normalizeKey(pattern)}`,
        dimension: "preflight_quality",
        severity: "critical",
        title: "Placeholder non rimosso",
        description: "Il contenuto contiene ancora testo provvisorio o segnaposto.",
        excerpt: match,
        reason: `Trovato placeholder: "${pattern}".`,
        fix: {
          id: `fix-placeholder-${normalizeKey(pattern)}`,
          title: "Rimuovi il placeholder",
          description: "Completa o elimina la parte provvisoria prima di procedere con l'analisi.",
        },
      }),
    );
  });

  const hashtagCount = (content.match(/#[\p{L}\p{N}_-]+/gu) ?? []).length;
  if (hashtagCount > 8) {
    findings.push(
      createFinding({
        key: "preflight-too-many-hashtags",
        dimension: "preflight_quality",
        severity: "low",
        title: "Troppi hashtag",
        description: "Un numero eccessivo di hashtag puo' rendere il contenuto meno leggibile.",
        excerpt: `${hashtagCount} hashtag`,
        reason: "Il contenuto supera otto hashtag.",
        fix: {
          id: "fix-too-many-hashtags",
          title: "Riduci gli hashtag",
          description: "Mantieni solo quelli davvero utili al canale e al pubblico.",
        },
      }),
    );
  }

  if (CTA_REQUIRED_OBJECTIVES.includes(check.objective as (typeof CTA_REQUIRED_OBJECTIVES)[number]) && !hasCallToAction(content)) {
    findings.push(
      createFinding({
        key: "preflight-missing-cta",
        dimension: "preflight_quality",
        severity: "medium",
        title: "Call to action assente",
        description: "L'obiettivo scelto richiede un'azione, ma il testo non contiene un invito esplicito.",
        excerpt: content.slice(0, 140),
        reason: "Obiettivo di conversione senza CTA rilevabile dai controlli locali.",
        fix: {
          id: "fix-missing-cta",
          title: "Aggiungi un'azione chiara",
          description: "Inserisci una richiesta concreta e coerente con il canale, senza trasformare il testo in vendita aggressiva.",
        },
      }),
    );
  }

  return findings;
}

function createFinding({
  key,
  dimension,
  severity,
  title,
  description,
  excerpt,
  reason,
  fix,
}: {
  key: string;
  dimension: AuditDimension;
  severity: Severity;
  title: string;
  description: string;
  excerpt: string;
  reason: string;
  fix: Fix;
}): FindingInput {
  return {
    key,
    dimension,
    severity,
    title,
    description,
    evidence: {
      excerpt,
      reason,
    },
    fix,
  };
}

function dedupeFindings(findings: FindingInput[]): ReviewFinding[] {
  const seen = new Set<string>();

  return findings
    .filter((finding) => {
      const key = `${finding.dimension}-${finding.key}-${finding.evidence.excerpt.toLowerCase()}`;
      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    })
    .map(({ key, ...finding }, index) => ({
      ...finding,
      id: `${key}-${index + 1}`,
    }));
}

function findCaseInsensitive(content: string, pattern: string) {
  const index = content.toLowerCase().indexOf(pattern.toLowerCase());
  if (index < 0) {
    return null;
  }

  return content.slice(index, index + pattern.length);
}

function findUppercaseExcess(content: string) {
  return content.match(/(?:[A-ZÀ-ÖØ-Þ0-9]{3,}[\s,.!?;:]*){3,}/u)?.[0]?.trim() ?? null;
}

function hasCallToAction(content: string) {
  return /\b(scrivi|prenota|contattaci|contattami|scarica|iscriviti|clicca|rispondi|acquista|prova|richiedi|manda)\b/i.test(
    content,
  );
}

function normalizeKey(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
