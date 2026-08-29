import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, RotateCcw, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { BookOpen, Headphones, Mic, Puzzle } from 'lucide-react';
import type { MockTestQuestion, MockTestResult, MockTestSection } from '../types/mockTest';
import { MOCK_TEST_SECTION_LABELS, MOCK_TEST_SECTION_COUNTS } from '../types/mockTest';
import { READING_QUESTIONS } from '../data/readingQuestions';
import { LISTENING_QUESTIONS } from '../data/listeningQuestions';
import { SPEAKING_PROMPTS } from '../data/speakingQuestions';
import { SENTENCE_BUILDING_QUESTIONS } from '../data/sentenceBuildingQuestions';
import type { ReadingQuestion } from '../types/reading';
import type { ListeningQuestion } from '../types/listening';
import type { SpeakingPrompt } from '../types/speaking';
import type { SentenceBuildingQuestion } from '../types/sentenceBuilding';

type Phase = 'loading' | 'error' | 'results';

interface StoredResult {
  result: MockTestResult;
  questions: MockTestQuestion[] | null;
}

type ReadingMockQ = { type: 'reading'; data: ReadingQuestion; sectionIndex: number; globalIndex: number };
type ListeningMockQ = { type: 'listening'; data: ListeningQuestion; sectionIndex: number; globalIndex: number };
type SpeakingMockQ = { type: 'speaking'; data: SpeakingPrompt; sectionIndex: number; globalIndex: number };
type SentenceBuildingMockQ = { type: 'sentence-building'; data: SentenceBuildingQuestion; sectionIndex: number; globalIndex: number };

function getReadingQuestions(questions: MockTestQuestion[] | null): ReadingMockQ[] {
  if (questions && questions.length > 0) {
    return questions.filter((q): q is ReadingMockQ => q.type === 'reading');
  }
  return READING_QUESTIONS.map((q, i) => ({ type: 'reading', data: q, sectionIndex: i, globalIndex: i }));
}

function getListeningQuestions(questions: MockTestQuestion[] | null): ListeningMockQ[] {
  if (questions && questions.length > 0) {
    return questions.filter((q): q is ListeningMockQ => q.type === 'listening');
  }
  return LISTENING_QUESTIONS.map((q, i) => ({ type: 'listening', data: q, sectionIndex: i, globalIndex: i }));
}

function getSpeakingQuestions(questions: MockTestQuestion[] | null): SpeakingMockQ[] {
  if (questions && questions.length > 0) {
    return questions.filter((q): q is SpeakingMockQ => q.type === 'speaking');
  }
  return SPEAKING_PROMPTS.map((q, i) => ({ type: 'speaking', data: q, sectionIndex: i, globalIndex: i }));
}

function getSentenceBuildingQuestions(questions: MockTestQuestion[] | null): SentenceBuildingMockQ[] {
  if (questions && questions.length > 0) {
    return questions.filter((q): q is SentenceBuildingMockQ => q.type === 'sentence-building');
  }
  return SENTENCE_BUILDING_QUESTIONS.map((q, i) => ({ type: 'sentence-building', data: q, sectionIndex: i, globalIndex: i }));
}

const SECTION_ICONS: Record<MockTestSection, typeof BookOpen> = {
  'reading': BookOpen,
  'listening': Headphones,
  'speaking': Mic,
  'sentence-building': Puzzle,
};

const SECTION_COLORS: Record<MockTestSection, { text: string; bg: string; ring: string }> = {
  'reading': { text: 'text-sky-600', bg: 'bg-sky-50', ring: 'ring-sky-200' },
  'listening': { text: 'text-violet-600', bg: 'bg-violet-50', ring: 'ring-violet-200' },
  'speaking': { text: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-200' },
  'sentence-building': { text: 'text-amber-600', bg: 'bg-amber-50', ring: 'ring-amber-200' },
};

function scoreBg(score: number): string {
  if (score >= 90) return 'from-emerald-500 to-teal-500';
  if (score >= 75) return 'from-blue-500 to-indigo-500';
  if (score >= 60) return 'from-amber-500 to-orange-500';
  return 'from-rose-500 to-pink-500';
}
function scoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600';
  if (score >= 75) return 'text-blue-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-rose-600';
}
function performanceMessage(score: number): string {
  if (score >= 90) return 'Excellent performance across all skills.';
  if (score >= 75) return 'Good performance. Keep practicing.';
  if (score >= 60) return 'Good start. More practice will improve accuracy.';
  return 'Keep practicing to strengthen all communication skills.';
}

function fmtTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function MockTestResultsPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('loading');
  const [result, setResult] = useState<MockTestResult | null>(null);
  const [storedQuestions, setStoredQuestions] = useState<MockTestQuestion[] | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('vp:mock-test:result');
    if (!raw) { setPhase('error'); return; }
    try {
      const stored: StoredResult = JSON.parse(raw);
      setResult(stored.result);
      setStoredQuestions(stored.questions ?? null);
      setPhase('results');
    } catch { setPhase('error'); }
  }, []);

  if (phase === 'error' || phase === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="vp-container py-14">
          <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
              <AlertTriangle className="h-7 w-7 text-rose-600" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-rose-900">No results found</h2>
            <p className="mt-2 text-sm text-rose-700">
              You need to complete the mock test before viewing results.
            </p>
            <button
              type="button"
              onClick={() => navigate('/mock-test')}
              className="mt-5 inline-flex items-center gap-1 rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-500"
            >
              Start Mock Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;
  const { sectionScores, timeUsedSeconds, answers } = result;

  const totalQuestions =
    MOCK_TEST_SECTION_COUNTS.reading +
    MOCK_TEST_SECTION_COUNTS.listening +
    MOCK_TEST_SECTION_COUNTS.speaking +
    MOCK_TEST_SECTION_COUNTS['sentence-building'];

  const source = result.questionSource ?? (storedQuestions ? 'ai' : 'fallback');

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="vp-container py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <div className="text-center">
            <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${scoreBg(result.overallScore)} shadow-xl`}>
              <span className="text-3xl font-bold text-white">{result.overallScore}</span>
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Mock Test Complete
            </h1>
            <p className={`mt-2 text-lg font-medium ${scoreColor(result.overallScore)}`}>
              {performanceMessage(result.overallScore)}
            </p>
          </div>

          {/* Time */}
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
              <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
            </svg>
            <span>Completed in {fmtTime(timeUsedSeconds)}</span>
          </div>

          {/* Question source indicator */}
          {source === 'ai' ? (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-700">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <p>AI Generated — questions were created by the AI for this session.</p>
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <p>Built-in Test — AI generation was unavailable; built-in questions were used.</p>
            </div>
          )}

          {/* Section scores */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(['reading', 'listening', 'speaking', 'sentence-building'] as MockTestSection[]).map((section) => {
              const score = sectionScores[section].score;
              const { text, bg, ring } = SECTION_COLORS[section];
              const Icon = SECTION_ICONS[section];
              return (
                <div key={section} className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
                  <div className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl ${bg} ring-1 ring-inset ${ring}`}>
                    <Icon className={`h-5 w-5 ${text}`} />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{score}</p>
                  <p className="text-xs text-slate-500">{MOCK_TEST_SECTION_LABELS[section]}</p>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => { sessionStorage.removeItem('vp:mock-test:result'); navigate('/mock-test/test?autostart=ai'); }}
              className="vp-btn-primary flex-1 justify-center"
            >
              <RotateCcw className="h-4 w-4" />
              Practice Again
            </button>
            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="vp-btn-secondary flex-1 justify-center"
            >
              Back to Practice
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Section detail reviews */}
          <div className="mt-10 space-y-8">
            {/* READING */}
            <SectionReview
              title="Reading"
              icon={BookOpen}
              colorClass="bg-sky-50 ring-sky-200 text-sky-600"
              score={sectionScores.reading.score}
              questions={getReadingQuestions(storedQuestions)}
              renderItem={(q, idx) => {
                const data = q.data;
                const sel = answers.reading[data.id];
                const isCorrect = sel === data.correctAnswer;
                return (
                  <div key={data.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">Question {idx + 1}</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${isCorrect ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'}`}>
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-slate-800">{data.question}</p>
                      {!isCorrect && sel !== null && sel !== undefined && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                            Your answer: {data.options[sel]}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                            Correct: {data.options[data.correctAnswer]}
                          </span>
                        </div>
                      )}
                      <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Explanation</p>
                        <p className="mt-1 text-sm text-slate-700">{data.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            {/* LISTENING */}
            <SectionReview
              title="Listening"
              icon={Headphones}
              colorClass="bg-violet-50 ring-violet-200 text-violet-600"
              score={sectionScores.listening.score}
              questions={getListeningQuestions(storedQuestions)}
              renderItem={(q, idx) => {
                const data = q.data;
                const sel = answers.listening[data.id];
                const isCorrect = sel === data.correctAnswer;
                return (
                  <div key={data.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">Question {idx + 1}</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${isCorrect ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'}`}>
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="mb-1 text-xs text-slate-500 italic">{data.scene}</p>
                      <p className="text-sm font-medium text-slate-800">{data.question}</p>
                      {!isCorrect && sel !== null && sel !== undefined && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                            Your answer: {data.options[sel]}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                            Correct: {data.options[data.correctAnswer]}
                          </span>
                        </div>
                      )}
                      <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Explanation</p>
                        <p className="mt-1 text-sm text-slate-700">{data.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            {/* SPEAKING */}
            <SectionReview
              title="Speaking"
              icon={Mic}
              colorClass="bg-rose-50 ring-rose-200 text-rose-600"
              score={sectionScores.speaking.score}
              questions={getSpeakingQuestions(storedQuestions)}
              renderItem={(q, idx) => {
                const prompt = q.data;
                const resp = answers.speaking[prompt.id];
                const hasResponse = resp && resp.durationSeconds > 0;
                return (
                  <div key={prompt.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">Prompt {idx + 1}</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${hasResponse ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-amber-200'}`}>
                        {hasResponse ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {hasResponse ? 'Completed' : 'Skipped'}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-slate-800">{prompt.prompt}</p>
                      <p className="mt-1 text-xs text-slate-500">Category: {prompt.category}</p>
                      {hasResponse && (
                        <div className="mt-3 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200">
                              Duration: {resp.durationSeconds}s
                            </span>
                            {resp.isFallback && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                                Text response
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {[
                              { label: 'Fluency', value: resp.fluencyScore },
                              { label: 'Vocabulary', value: resp.vocabularyScore },
                              { label: 'Grammar', value: resp.grammarScore },
                              { label: 'Completion', value: resp.completionScore },
                            ].map(({ label, value }) => (
                              <div key={label} className="rounded-lg bg-slate-50 px-3 py-2 text-center">
                                <p className="text-lg font-bold text-slate-900">{value}</p>
                                <p className="text-xs text-slate-500">{label}</p>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Feedback</p>
                            <p className="mt-1 text-sm text-slate-700">{getSpeakingFeedback(resp)}</p>
                          </div>
                        </div>
                      )}
                      {!hasResponse && (
                        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">
                          No response was recorded for this prompt.
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
            />

            {/* SENTENCE BUILDING */}
            <SectionReview
              title="Sentence Building"
              icon={Puzzle}
              colorClass="bg-amber-50 ring-amber-200 text-amber-600"
              score={sectionScores['sentence-building'].score}
              questions={getSentenceBuildingQuestions(storedQuestions)}
              renderItem={(q, idx) => {
                const data = q.data;
                const answer = answers['sentence-building'][data.id];
                const hasAnswer = !!answer && answer.constructedSentenceText.trim().length > 0;
                const isCorrect = answer?.isCorrect ?? false;
                return (
                  <div key={data.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                      <span className="text-sm font-semibold text-slate-700">Question {idx + 1}</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${isCorrect && hasAnswer ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'}`}>
                        {isCorrect && hasAnswer ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {isCorrect && hasAnswer ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {data.scrambledWords.map((w) => (
                          <span key={w.id} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                            {w.text}
                          </span>
                        ))}
                      </div>
                      {hasAnswer ? (
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Your Sentence</p>
                            <p className={`mt-1 rounded-lg px-3 py-2 text-sm font-medium ${isCorrect ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-200'}`}>
                              {answer.constructedSentenceText}
                            </p>
                          </div>
                          {!isCorrect && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Correct Sentence</p>
                              <p className="mt-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
                                {data.correctSentence}
                              </p>
                            </div>
                          )}
                          <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Explanation</p>
                            <p className="mt-1 text-sm text-slate-700">{data.explanation}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">No response provided.</p>
                      )}
                    </div>
                  </div>
                );
              }}
            />
          </div>

          {/* Pronunciation disclaimer */}
          <div className="mt-8 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
            <p className="text-sm text-slate-600">
              <strong>Pronunciation:</strong> The browser cannot evaluate pronunciation without a dedicated AI speech model. This is a free local version that provides content and structure-based feedback only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Section Review sub-component ─────────────────────────────────────────

function SectionReview<T>({
  title, icon: Icon, colorClass, score, questions, renderItem,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  score: number;
  questions: T[];
  renderItem: (q: T, idx: number) => React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset ${colorClass.split(' ').slice(1).join(' ')}`}>
            <Icon className={`h-5 w-5 ${colorClass.split(' ')[0]}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <p className="text-xs text-slate-500">{questions.length} questions</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-slate-900">{score}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`h-5 w-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </button>
      {expanded && (
        <div className="mt-3 space-y-3 pl-2">
          {questions.map((q, i) => renderItem(q, i))}
        </div>
      )}
    </div>
  );
}

// ── Feedback helper ─────────────────────────────────────────────────────

function getSpeakingFeedback(resp: MockTestResult['answers']['speaking'][string]): string {
  if (!resp) return 'No response recorded.';
  const feedbacks = [];
  if (resp.completionScore < 40) feedbacks.push('Your response was too short. Aim for more detail.');
  else if (resp.completionScore < 70) feedbacks.push('Good length. Add more specific details next time.');
  else feedbacks.push('Good response length and structure.');

  if (resp.fluencyScore < 50) feedbacks.push('Try to speak more naturally with fewer pauses.');
  if (resp.grammarScore < 50) feedbacks.push('Review your sentence structure for grammar errors.');
  if (resp.vocabularyScore < 50) feedbacks.push('Try using a wider range of vocabulary.');

  return feedbacks.join(' ');
}
