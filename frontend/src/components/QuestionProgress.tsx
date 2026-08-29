import type { LucideIcon } from 'lucide-react';

interface QuestionProgressProps {
  current: number; // 1-based
  total: number;
  /** Header label, e.g. "Reading Practice" or "Listening Practice". */
  label: string;
  /** Icon to show next to the label. */
  icon: LucideIcon;
  /** Tailwind text color class for the icon, e.g. "text-sky-600". */
  iconColor: string;
  /** Tailwind background color class for the icon container, e.g. "bg-sky-50". */
  iconBg: string;
  /** Tailwind ring color class for the icon container, e.g. "ring-sky-200". */
  iconRing: string;
}

export default function QuestionProgress({
  current,
  total,
  label,
  icon: Icon,
  iconColor,
  iconBg,
  iconRing,
}: QuestionProgressProps) {
  const pct = Math.round((current / total) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-4">
        {/* Left: icon + label */}
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg} ring-1 ring-inset ${iconRing}`}
          >
            <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{label}</p>
            <p className="text-xs text-slate-500">
              Question {current} of {total}
            </p>
          </div>
        </div>

        {/* Right: progress ring */}
        <div className="relative h-10 w-10 shrink-0">
          <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              strokeWidth="4"
              className="stroke-slate-100"
            />
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-blue-500 transition-all duration-500"
              strokeDasharray={`${2 * Math.PI * 16}`}
              strokeDashoffset={`${2 * Math.PI * 16 * (1 - current / total)}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-slate-600">
            {pct}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
