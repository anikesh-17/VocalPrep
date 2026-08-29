import { CheckCircle2 } from 'lucide-react';
import type { ReadingQuestion } from '../types/reading';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

interface MultipleChoiceQuestionProps {
  question: ReadingQuestion;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  /** When true, options are shown with correct/incorrect styling (results page). */
  showAnswers?: boolean;
}

export default function MultipleChoiceQuestion({
  question,
  selectedIndex,
  onSelect,
  showAnswers = false,
}: MultipleChoiceQuestionProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Question header */}
      {question.type && (
        <span className="mb-3 inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
          {question.type}
        </span>
      )}
      <h2 className="text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
        {question.question}
      </h2>

      {/* Options */}
      <div className="mt-5 space-y-2.5">
        {question.options.map((option, idx) => {
          const isSelected = selectedIndex === idx;
          const isCorrect = idx === question.correctAnswer;

          let optionClass =
            'flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-all duration-150';

          if (showAnswers) {
            if (isCorrect) {
              optionClass +=
                ' border-emerald-300 bg-emerald-50 ring-1 ring-inset ring-emerald-300';
            } else if (isSelected && !isCorrect) {
              optionClass +=
                ' border-rose-300 bg-rose-50 ring-1 ring-inset ring-rose-300';
            } else {
              optionClass += ' border-slate-200 bg-slate-50 text-slate-500';
            }
          } else {
            if (isSelected) {
              optionClass +=
                ' border-blue-400 bg-blue-50 ring-2 ring-inset ring-blue-300 text-blue-900';
            } else {
              optionClass +=
                ' border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40 text-slate-800';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => !showAnswers && onSelect(idx)}
              disabled={showAnswers}
              className={optionClass}
              aria-pressed={isSelected}
            >
              {/* Label badge */}
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold transition-colors sm:h-7 sm:w-7 ${
                  showAnswers && isCorrect
                    ? 'bg-emerald-500 text-white'
                    : showAnswers && isSelected && !isCorrect
                      ? 'bg-rose-500 text-white'
                      : isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                }`}
              >
                {OPTION_LABELS[idx]}
              </span>

              {/* Option text */}
              <span className="flex-1 text-left text-sm leading-relaxed sm:text-base">
                {option}
              </span>

              {/* Correct badge (results only) */}
              {showAnswers && isCorrect && (
                <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
