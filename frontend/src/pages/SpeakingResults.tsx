import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, CheckCircle2, XCircle, AlertCircle, Sparkles } from 'lucide-react';
import type { SpeakingResult, SpeakingResponse, SpeakingEvaluation } from '../types/speaking';

interface SpeakingResultWithEvaluations extends SpeakingResult {
  evaluations?: Record<string, {
    evaluation: SpeakingEvaluation | null;
    status: string;
    error: string | null;
  }>;
  transcripts?: Record<string, string>;
  hasAIEvaluations?: boolean;
  questionSource?: 'ai' | 'fallback';
}

function performanceMessage(score: number): string {
  if (score >= 90) return 'Excellent speaking performance.';
  if (score >= 75) return 'Good performance. Keep practicing.';
  if (score >= 60) return 'Good start. More practice will improve accuracy.';
  return 'Keep practicing to improve your speaking skills.';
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

export default function SpeakingResults({ result }: SpeakingResultsProps) {
  const { totalQuestions, prompts, scores } = result;
  const evaluations = (result as SpeakingResultWithEvaluations).evaluations || {};
  const transcripts = (result as SpeakingResultWithEvaluations).transcripts || {};
  const hasAIEvaluations = (result as SpeakingResultWithEvaluations).hasAIEvaluations ?? false;
  const questionSource = (result as SpeakingResultWithEvaluations).questionSource ?? 'ai';

  // Check if any evaluations failed
  const failedEvaluations = Object.values(evaluations).filter(
    (e) => e.status === 'failed'
  ).length;
  const totalEvaluations = Object.values(evaluations).length;
  const successfulEvaluations = Object.values(evaluations).filter(
    (e) => e.status === 'completed'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="vp-container py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <div className="text-center">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${scoreBg(scores.overall)} shadow-xl`}
            >
              <span className="text-3xl font-bold text-white">{scores.overall}</span>
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Speaking Practice Complete
            </h1>
            <p className={`mt-2 text-lg font-medium ${scoreColor(scores.overall)}`}>
              {performanceMessage(scores.overall)}
            </p>
            {hasAIEvaluations && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Evaluated
              </div>
            )}
            {questionSource === 'fallback' && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                Built-in questions (AI unavailable)
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              label="Prompts Answered"
              value={totalQuestions.toString()}
              className="border-emerald-200 bg-emerald-50/50"
            />
            <StatCard
              icon={<XCircle className="h-5 w-5 text-rose-600" />}
              label="Incomplete"
              value={(totalQuestions - Math.round((scores.completion / 100) * totalQuestions)).toString()}
              className="border-rose-200 bg-rose-50/50"
            />
            <StatCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-blue-600">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              }
              label="Fluency"
              value={`${scores.fluency}%`}
              className="border-blue-200 bg-blue-50/50"
            />
            <StatCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-violet-600">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              label="Grammar"
              value={`${scores.grammar}%`}
              className="border-violet-200 bg-violet-50/50"
            />
            <StatCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-amber-500">
                  <path d="M21 15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              }
              label="Vocabulary"
              value={`${scores.vocabulary}%`}
              className="border-amber-200 bg-amber-50/50"
            />
          </div>

          {/* Note about pronunciation */}
          <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
            <p className="text-sm text-slate-600">
              <strong>Pronunciation:</strong> The browser cannot evaluate pronunciation accurately without a dedicated AI speech evaluation service. This is a free local version that focuses on content and structure assessment.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/practice/speaking" className="vp-btn-primary flex-1 justify-center">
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
              Review Your Responses
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review each prompt, your response, and AI feedback.
            </p>

            <div className="mt-6 space-y-5">
              {prompts.map((prompt, idx) => {
                const response = result.responses[idx];
                const isFallback = response?.response.isFallback || false;
                const transcript = transcripts[prompt.id] || (isFallback ? response?.response.url : '') || '';
                const evalData = evaluations[prompt.id];
                const hasEvaluation = evalData?.status === 'completed' && evalData.evaluation;
                const evalFailed = evalData?.status === 'failed';

                return (
                  <div
                    key={prompt.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Prompt header */}
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">
                        Prompt {idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        {hasEvaluation && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                            <Sparkles className="h-3.5 w-3.5" />
                            AI Score: {evalData.evaluation?.score}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                            !isFallback && response?.response.url
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-amber-50 text-amber-700 ring-amber-200'
                          }`}
                        >
                          {!isFallback && response?.response.url ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {!isFallback && response?.response.url
                            ? 'Completed'
                            : 'Incomplete'}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      {/* Prompt text */}
                      <div className="mb-4">
                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                          Prompt
                        </p>
                        <p className="mt-2 text-base text-slate-800">
                          {prompt.prompt}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          Category: {prompt.category} | Time limit: {prompt.estimatedTimeSeconds}s
                        </p>
                      </div>

                      {/* Response section */}
                      <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Your Response
                        </p>
                        {!isFallback && response?.response.url ? (
                          <div className="mt-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs text-slate-600">
                                Audio recording • {response.response.durationSeconds}s
                              </span>
                            </div>
                            {transcript ? (
                              <div className="rounded-lg bg-white p-3 border border-slate-200">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                                  Transcript
                                </p>
                                <p className="text-sm text-slate-700 italic">
                                  "{transcript}"
                                </p>
                              </div>
                            ) : (
                              <div className="rounded-lg bg-white p-3 border border-slate-200">
                                <p className="text-sm text-slate-600 italic">
                                  Audio recording - no transcript available
                                </p>
                              </div>
                            )}
                          </div>
                        ) : isFallback && response?.response.url ? (
                          <div className="mt-3">
                            <span className="text-xs text-amber-600">Text fallback response</span>
                            <div className="mt-2 rounded-lg bg-amber-50 p-3 border border-amber-200">
                              <p className="text-sm text-slate-700">
                                {response?.response.url || '(No text response)'}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3">
                            <span className="text-xs text-rose-600">No response recorded</span>
                            <div className="mt-2 rounded-lg bg-rose-50 p-3 border border-rose-200">
                              <p className="text-sm text-slate-600">
                                The user did not provide a response for this prompt.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* AI Evaluation */}
                      {hasEvaluation && evalData.evaluation && (
                        <div className="mb-4">
                          {/* Performance Breakdown */}
                          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-3">
                              AI Performance Breakdown
                            </p>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                              <MetricChip label="Relevance" value={evalData.evaluation.relevance} />
                              <MetricChip label="Fluency" value={evalData.evaluation.fluency} />
                              <MetricChip label="Grammar" value={evalData.evaluation.grammar} />
                              <MetricChip label="Vocabulary" value={evalData.evaluation.vocabulary} />
                              <MetricChip label="Organization" value={evalData.evaluation.organization} />
                            </div>
                          </div>

                          {/* Strengths */}
                          {evalData.evaluation.strengths && evalData.evaluation.strengths.length > 0 && (
                            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2">
                                Strengths
                              </p>
                              <ul className="space-y-1.5">
                                {evalData.evaluation.strengths.map((strength, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                                    <span>{strength}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Areas to Improve */}
                          {evalData.evaluation.improvements && evalData.evaluation.improvements.length > 0 && (
                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">
                                Areas to Improve
                              </p>
                              <ul className="space-y-1.5">
                                {evalData.evaluation.improvements.map((improvement, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                                    <span>{improvement}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* AI Feedback */}
                          {evalData.evaluation.feedback && (
                            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                                AI Feedback
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                                {evalData.evaluation.feedback}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Evaluation failed notice */}
                      {evalFailed && (
                        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                            <p className="text-sm font-medium text-amber-700">
                              AI evaluation unavailable
                            </p>
                          </div>
                          {evalData.error && (
                            <p className="mt-1 text-xs text-amber-600">{evalData.error}</p>
                          )}
                        </div>
                      )}

                      {/* Fallback feedback for questions without AI evaluation */}
                      {!hasEvaluation && !evalFailed && response?.metrics && (
                        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                            Basic Assessment
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {getFeedback(response.metrics)}
                          </p>
                        </div>
                      )}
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

interface SpeakingResultsProps {
  result: SpeakingResult;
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

interface MetricChipProps {
  label: string;
  value: number;
  suffix?: string;
}

function MetricChip({ label, value, suffix = '' }: MetricChipProps) {
  const getColor = (value: number) => {
    if (value >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (value >= 60) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (value >= 40) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset ${getColor(value)}`}
    >
      <span className="font-semibold">{label}:</span>
      <span>{value}{suffix}</span>
    </div>
  );
}

function getFeedback(metrics: { completionScore: number; fluencyScore: number; grammarScore: number; vocabularyScore: number; wordCount: number }): string {
  const feedbacks = [];

  if (metrics.completionScore < 40) {
    feedbacks.push('Your response was too short. Try to provide more detailed answers.');
  } else if (metrics.completionScore < 70) {
    feedbacks.push('Good response length. Consider adding more specific details.');
  } else {
    feedbacks.push('Good response length and structure.');
  }

  if (metrics.fluencyScore < 40) {
    feedbacks.push('Your response may benefit from more natural flow and fewer filler words.');
  } else if (metrics.fluencyScore < 70) {
    feedbacks.push('Your response has decent fluency. Try to reduce filler words like "um", "uh".');
  } else {
    feedbacks.push('Good fluency. Your response flows naturally.');
  }

  if (metrics.grammarScore < 40) {
    feedbacks.push('Some grammar issues detected. Consider reviewing your sentence structure.');
  } else if (metrics.grammarScore < 70) {
    feedbacks.push('Minor grammar issues. Your sentence structure is generally correct.');
  } else {
    feedbacks.push('Excellent grammar. Your sentences are well-structured.');
  }

  if (metrics.vocabularyScore < 40) {
    feedbacks.push('Expand your vocabulary by using more precise and varied words.');
  } else if (metrics.vocabularyScore < 70) {
    feedbacks.push('Good vocabulary usage. Add more descriptive words to enhance your response.');
  } else {
    feedbacks.push('Excellent vocabulary. You use a wide range of words effectively.');
  }

  return feedbacks.join(' ');
}