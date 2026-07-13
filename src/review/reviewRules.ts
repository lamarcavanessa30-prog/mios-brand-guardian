import type { AuditDimension, Severity } from "../domain/types";

export type TextMatchRule = {
  id: string;
  dimension: AuditDimension;
  severity: Severity;
  pattern: string;
  title: string;
  description: string;
  fixTitle: string;
  fixDescription: string;
};

export const ANTI_SLOP_RULES: TextMatchRule[] = [
  {
    id: "best-version",
    dimension: "anti_slop",
    severity: "high",
    pattern: "migliore versione di te",
    title: "Formula motivazionale generica",
    description: "Questa espressione e' molto usata nei contenuti motivazionali e rende il testo meno distintivo.",
    fixTitle: "Sostituisci la formula",
    fixDescription: "Usa un'affermazione concreta legata al tuo pubblico o al problema reale che stai affrontando.",
  },
  {
    id: "unlock-potential",
    dimension: "anti_slop",
    severity: "high",
    pattern: "sblocca il tuo potenziale",
    title: "Coachese ad alto rischio",
    description: "Promette trasformazione senza mostrare un meccanismo concreto.",
    fixTitle: "Rendi verificabile la promessa",
    fixDescription: "Spiega cosa cambia davvero per il lettore e quale prova sostiene il messaggio.",
  },
  {
    id: "innovative-solutions",
    dimension: "anti_slop",
    severity: "medium",
    pattern: "soluzioni innovative",
    title: "Corporate speak poco specifico",
    description: "La formula e' generica e puo' essere firmata da quasi qualunque azienda.",
    fixTitle: "Nomina il vantaggio reale",
    fixDescription: "Sostituisci la formula con il risultato concreto o il problema specifico che risolvi.",
  },
  {
    id: "market-leader",
    dimension: "anti_slop",
    severity: "medium",
    pattern: "leader di mercato",
    title: "Slogan autocelebrativo",
    description: "L'affermazione suona promozionale se non e' sostenuta da una prova immediata.",
    fixTitle: "Mostra una prova",
    fixDescription: "Aggiungi un dato verificabile oppure rimuovi la dichiarazione.",
  },
  {
    id: "journey-growth",
    dimension: "anti_slop",
    severity: "medium",
    pattern: "percorso di crescita",
    title: "Cliche' di trasformazione",
    description: "Questa immagine e' inflazionata e riduce la precisione del messaggio.",
    fixTitle: "Rendi il percorso specifico",
    fixDescription: "Descrivi il passaggio concreto che il lettore deve compiere.",
  },
];

export const PLACEHOLDER_PATTERNS = [
  "lorem ipsum",
  "[inserire",
  "{{",
  "xxx",
] as const;

export const CTA_REQUIRED_OBJECTIVES = ["conversion"] as const;
