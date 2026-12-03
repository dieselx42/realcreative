import { scoreBand } from "@/lib/score-bands";

interface ScoreDialProps {
  score: number;
  max: number;
}

/** Circular score gauge rendered with an SVG stroke-dasharray arc. */
export function ScoreDial({ score, max }: ScoreDialProps) {
  const pct = Math.round((score / max) * 100);
  const tone = scoreBand(pct);
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dash = (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-52 w-52">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={tone.color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-extrabold text-ink">{score}</span>
          <span className="text-sm text-ink-muted">out of {max}</span>
        </div>
      </div>
      <span className={`mt-3 text-sm font-semibold ${tone.textClass}`}>
        {tone.label}
      </span>
    </div>
  );
}
