export const VERDICTS = [
  "publish",
  "improve_before_publishing",
  "rewrite",
  "do_not_publish",
] as const;

export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_LABELS: Record<Verdict, string> = {
  publish: "Pubblica",
  improve_before_publishing: "Migliora prima di pubblicare",
  rewrite: "Riscrivi",
  do_not_publish: "Non pubblicare",
};