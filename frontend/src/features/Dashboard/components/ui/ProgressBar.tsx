import { TONE_CLASS, type Tone } from "../../utils/status";

interface Segment {
  value: number;
  tone: Tone;
  label: string;
}

export function ProgressBar({
  value,
  tone = "primary",
  label,
  muted,
  className = "h-1.5",
}: {
  value: number | null;
  tone?: Tone;
  label: string;
  muted?: boolean;
  className?: string;
}) {
  const width = value === null ? 0 : Math.min(Math.max(value, 0), 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? undefined : Math.round(width)}
      className={`w-full overflow-hidden rounded-full bg-secondary-100 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${TONE_CLASS[tone].bar} ${
          muted ? "opacity-40" : ""
        }`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export function SegmentedBar({
  segments,
  label,
  className = "h-1.5",
}: {
  segments: Segment[];
  label: string;
  className?: string;
}) {
  const total = segments.reduce((sum, s) => sum + Math.max(s.value, 0), 0);
  return (
    <div
      role="img"
      aria-label={`${label}: ${segments.map((s) => `${s.label} ${s.value}`).join("، ")}`}
      className={`flex w-full gap-0.5 overflow-hidden rounded-full bg-secondary-100 ${className}`}
    >
      {total > 0 &&
        segments.map((s) =>
          s.value > 0 ? (
            <div
              key={s.label}
              className={`h-full ${TONE_CLASS[s.tone].bar}`}
              style={{ width: `${(s.value / total) * 100}%` }}
            />
          ) : null,
        )}
    </div>
  );
}
