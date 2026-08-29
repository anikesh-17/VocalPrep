import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle, RotateCcw, AlertTriangle, Sparkles } from 'lucide-react';
import type { SentenceBuildingResult } from '../types/sentenceBuilding';

function performanceMessage(score: number): string {
  if (score >= 90) return 'Excellent sentence-building skills.';
  if (score >= 75) return 'Good performance. Keep practicing.';
  if (score >= 60) return 'Good start. More practice will improve accuracy.';
  return 'Keep practicing to improve your sentence-building skills.';
}

function scoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600';
  if (score >= 75) return 'text-blue-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-rose-600';
}

function scoreBg(score: number): string {
  if (score >= 90) return 'from-emerald-500 to-teal-500';
  if (score >= 75) return 'from-blue-500 to-indigo-500';
  if (score >= 60) return 'from-amber-500 to-orange-500';
  return 'from-rose-500 to-pink-500';
}

export default function SentenceBuildingResults({ result }: SentenceBuildingResultsProps) {
  const { totalQuestions, correctCount, score, answers, questions } = result;
  const isFallback = result.questionSource === 'fallback';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="vp-container py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <div className="text-center">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${scoreBg(score)} shadow-xl`}
            >
              <span className="text-3xl font-bold text-white">{score}</span>
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Sentence Building Complete
            </h1>
            <p className={`mt-2 text-lg font-medium ${scoreColor(score)}`}>
              {performanceMessage(score)}
            </p>
          </div>

          {/* Question source indicator */}
          {isFallback ? (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <p>
                Built-in Test — these questions are from the local practice set.
              </p>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-700">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <p>AI Generated — these questions were created by the AI for this session.</p>
            </div>
          )}

          {/* Stats row */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              label="Correct"
              value={correctCount.toString()}
              className="border-emerald-200 bg-emerald-50/50"
            />
            <StatCard
              icon={<XCircle className="h-5 w-5 text-rose-600" />}
              label="Incorrect"
              value={(totalQuestions - correctCount).toString()}
              className="border-rose-200 bg-rose-50/50"
            />
            <StatCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-blue-600">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              }
              label="Total"
              value={totalQuestions.toString()}
              className="border-blue-200 bg-blue-50/50"
            />
            <StatCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-amber-500">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              label="Accuracy"
              value={`${Math.round((correctCount / totalQuestions) * 100)}%`}
              className="border-amber-200 bg-amber-50/50"
            />
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/practice/sentence-building" className="vp-btn-primary flex-1 justify-center">
              <RotateCcw className="h-4 w-4" />
              Practice Again
            </Link>
            <Link to="/practice" className="vp-btn-secondary flex-1 justify-center">
              Back to Practice
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Answer review */}
          <div className="mt-10">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Review Your Answers
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare your sentence with the correct answer for each question.
            </p>

            <div className="mt-6 space-y-5">
              {answers.map((answer, idx) => {
                const q = questions[idx];
                const isCorrect = answer.isCorrect;
                return (
                  <div
                    key={q.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Question header */}
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">
                        Question {idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-rose-50 text-rose-700 ring-rose-200'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      {/* Your answer vs correct answer */}
                      <div className="mb-4 flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                            Your Sentence
                          </span>
                          <span
                            className={`rounded-xl px-4 py-3 text-sm font-medium ${
                              isCorrect
                                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
                                : 'bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-200'
                            }`}
                          >
                            {answer.constructedSentenceText || '(no answer)'}
                          </span>
                        </div>
                        {!isCorrect && (
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                              Correct Sentence
                            </span>
                            <span className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
                              {q.correctSentence}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Scrambled words display */}
                      <div className="mb-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Words to Arrange
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {q.scrambledWords.map((w) => (
                            <span
                              key={w.id}
                              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
                            >
                              {w.text}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Explanation */}
                      <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                          Explanation
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {q.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SentenceBuildingResultsProps {
  result: SentenceBuildingResult;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}

function StatCard({ icon, label, value, className }: StatCardProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border p-4 ${className ?? 'border-slate-200 bg-white'}`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}