import { CheckCircle2, ArrowRight, LucideIcon } from 'lucide-react';
import type { MockTestSection } from '../types/mockTest';
import { MOCK_TEST_SECTION_LABELS } from '../types/mockTest';

interface MockTestSectionTransitionProps {
  /** The section that was just completed. */
  completedSection: MockTestSection;
  /** The section that comes next, or null if this was the last section. */
  nextSection: MockTestSection | null;
  /** Score from the completed section (0-100). */
  completedScore: number;
  onContinue: () => void;
  icon: LucideIcon;
  color: 'sky' | 'violet' | 'rose' | 'amber';
}

const colorClasses: Record<string, { bg: string; ring: string; text: string; gradient: string }> = {
  sky: { bg: 'bg-sky-50', ring: 'ring-sky-200', text: 'text-sky-600', gradient: 'from-sky-500 to-blue-500' },
  violet: { bg: 'bg-violet-50', ring: 'ring-violet-200', text: 'text-violet-600', gradient: 'from-violet-500 to-purple-500' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-200', text: 'text-rose-600', gradient: 'from-rose-500 to-pink-500' },
  amber: { bg: 'bg-amber-50', ring: 'ring-amber-200', text: 'text-amber-600', gradient: 'from-amber-500 to-orange-500' },
};

export default function MockTestSectionTransition({
  completedSection,
  nextSection,
  completedScore,
  onContinue,
  icon: Icon,
  color,
}: MockTestSectionTransitionProps) {
  const colors = colorClasses[color];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl ${colors.bg} ring-1 ring-inset ${colors.ring}`}>
          <CheckCircle2 className={`h-10 w-10 ${colors.text}`} />
        </div>

        <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {MOCK_TEST_SECTION_LABELS[completedSection]} Complete
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          You scored
        </p>
        <p className={`mt-1 text-4xl font-bold ${colors.text}`}>
          {completedScore}
          <span className="text-2xl text-slate-400">/100</span>
        </p>

        {nextSection ? (
          <>
            <p className="mt-6 text-base text-slate-600">
              Next: <span className="font-semibold text-slate-900">{MOCK_TEST_SECTION_LABELS[nextSection]}</span>
            </p>

            <button
              type="button"
              onClick={onContinue}
              className="vp-btn-primary mt-6 w-full justify-center sm:w-auto"
            >
              Continue to {MOCK_TEST_SECTION_LABELS[nextSection]}
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <p className="mt-6 text-base text-slate-600">
              You've completed all sections. Ready to see your results?
            </p>

            <button
              type="button"
              onClick={onContinue}
              className="vp-btn-primary mt-6 w-full justify-center sm:w-auto"
            >
              View Results
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
