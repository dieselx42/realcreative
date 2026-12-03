/**
 * One definition of what a percentage score means, shared by the score dial,
 * the category bars and the report email so they always agree.
 */
export type ScoreBandKey = "strong" | "good" | "needs_work" | "at_risk";

export interface ScoreBand {
  key: ScoreBandKey;
  /** Full label, used next to the overall score. */
  label: string;
  /** Short label, used next to each category bar. */
  shortLabel: string;
  /** Fill color for dials and bars. */
  color: string;
  /** Tailwind text color class for the label. */
  textClass: string;
}

export function scoreBand(pct: number): ScoreBand {
  if (pct >= 80)
    return { key: "strong", label: "Strong", shortLabel: "Strong", color: "#16a34a", textClass: "text-green-700" };
  if (pct >= 60)
    return { key: "good", label: "Good, with gaps", shortLabel: "Good", color: "#65a30d", textClass: "text-lime-700" };
  if (pct >= 40)
    return { key: "needs_work", label: "Needs work", shortLabel: "Needs work", color: "#f59e0b", textClass: "text-amber-700" };
  return { key: "at_risk", label: "At risk", shortLabel: "At risk", color: "#dc2626", textClass: "text-red-700" };
}
