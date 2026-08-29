import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface TestNavigationProps {
  current: number;
  total: number;
  canGoBack: boolean;
  hasAnswer: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export default function TestNavigation({
  current,
  total,
  canGoBack,
  hasAnswer,
  onPrevious,
  onNext,
}: TestNavigationProps) {
  const isLast = current === total;
  const label = isLast ? 'Finish Practice' : 'Next';

  return (
    <div className="flex items-center justify-between gap-4">
      {/* Previous */}
      <button
        type="button"
        onClick={onPrevious}
        disabled={!canGoBack}
        className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-150 ${
          canGoBack
            ? 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 hover:-translate-y-px hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2'
            : 'cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400'
        }`}
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </button>

      {/* Progress dots */}
      <div className="hidden items-center gap-1.5 sm:flex">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`h-2 w-2 rounded-full transition-colors ${
              i < current
                ? 'bg-blue-500'
                : i === current
                  ? 'bg-blue-400 ring-2 ring-blue-200'
                  : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {/* Next / Finish */}
      <button
        type="button"
        onClick={onNext}
        disabled={!hasAnswer}
        className={`inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          hasAnswer
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-500 hover:-translate-y-px hover:shadow-blue-400/35 focus-visible:ring-blue-400'
            : 'cursor-not-allowed bg-slate-200 text-slate-400'
        }`}
      >
        {label}
        {isLast ? (
          <Check className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
