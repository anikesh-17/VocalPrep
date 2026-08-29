import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Puzzle, Clock, ListChecks, Play, Loader2, RefreshCw, AlertTriangle, Sparkles } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import QuestionProgress from '../components/QuestionProgress';
import SentenceBuilder from '../components/SentenceBuilder';
import TestNavigation from '../components/TestNavigation';
import {
  SENTENCE_BUILDING_QUESTIONS,
  SENTENCE_BUILDING_TOTAL_QUESTIONS,
  SENTENCE_BUILDING_ESTIMATED_MINUTES,
} from '../data/sentenceBuildingQuestions';
import type { SentenceBuildingQuestion, SentenceBuildingResult, SentenceWord } from '../types/sentenceBuilding';
import { SKILL_BY_SLUG } from '../data/practice';
import {
  AIRequestError,
  generateSentenceBuildingSet,
  type AISentenceBuildingQuestion,
  type AIGeneratedSentenceBuildingSet,
} from '../services/ai';

type Phase = 'intro' | 'loading' | 'error' | 'test';
type QuestionSource = 'ai' | 'fallback';

interface SessionQuestions {
  source: QuestionSource;
  questions: SentenceBuildingQuestion[];
  setId: string | null;
}

function toSentenceBuildingQuestion(q: AISentenceBuildingQuestion): SentenceBuildingQuestion {
  // Assign unique internal token IDs based on the word text + index.
  // This allows duplicate words to be selected independently.
  const scrambledWords: SentenceWord[] = q.scrambledWords.map(
    (text, idx) => ({ id: `${q.id}-w${idx}`, text })
  );
  return {
    id: q.id,
    scrambledWords,
    correctSentence: q.correctSentence,
    explanation: q.explanation,
  };
}

function normaliseQuestions(result: AIGeneratedSentenceBuildingSet): SentenceBuildingQuestion[] {
  if (!result || !result.set || !Array.isArray(result.set.questions)) return [];
  return result.set.questions
    .filter((q) => q && q.id && Array.isArray(q.scrambledWords) && q.correctSentence)
    .map((q) => toSentenceBuildingQuestion(q));
}

export default function SentenceBuildingTestPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('intro');
  const [session, setSession] = useState<SessionQuestions | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const skill = SKILL_BY_SLUG['sentence-building'];

  const questions = session?.questions ?? [];
  const question = questions[currentIndex];
  const selectedWordIds = question ? (answers[question.id] || []) : [];
  const constructedWords = question
    ? question.scrambledWords.filter((w) => selectedWordIds.includes(w.id))
    : [];
  const constructedSentenceText = constructedWords.map((w) => w.text).join(' ');
  const isLast = questions.length > 0 && currentIndex === questions.length - 1;

  // ── Start a new test (AI or fallback) ────────────────────────────────────
  const startNewSession = async (mode: 'ai' | 'fallback') => {
    setCurrentIndex(0);
    setAnswers({});
    setLoadError(null);

    if (mode === 'fallback') {
      setSession({
        source: 'fallback',
        questions: SENTENCE_BUILDING_QUESTIONS,
        setId: null,
      });
      setPhase('test');
      return;
    }

    setPhase('loading');
    try {
      const result: AIGeneratedSentenceBuildingSet = await generateSentenceBuildingSet();
      const normalised = normaliseQuestions(result);
      if (normalised.length < 1) {
        throw new Error('AI returned an empty question set.');
      }
      setSession({
        source: 'ai',
        questions: normalised,
        setId: result.set_id,
      });
      setPhase('test');
    } catch (err) {
      const message =
        err instanceof AIRequestError
          ? err.message
          : 'Something went wrong while contacting the AI service.';
      setLoadError(message);
      setPhase('error');
    }
  };

  // Build the result and navigate when finishing
  const handleFinish = () => {
    const answerRecords = questions.map((q) => {
      const selectedWordIds = answers[q.id] || [];
      const constructedWords = q.scrambledWords.filter((w) => selectedWordIds.includes(w.id));
      const constructedSentenceText = constructedWords.map((w) => w.text).join(' ');

      // Normalize comparison for scoring
      const normalizeSentence = (sentence: string): string => {
        return sentence
          .trim()
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .replace(/[.!?]+$/, ''); // Remove trailing punctuation
      };

      const correctNormalized = normalizeSentence(q.correctSentence);
      const userNormalized = normalizeSentence(constructedSentenceText);
      const isCorrect = correctNormalized === userNormalized;

      return {
        questionId: q.id,
        constructedSentenceWords: selectedWordIds,
        constructedSentenceText: constructedSentenceText,
        isCorrect,
      };
    });

    const correctCount = answerRecords.filter((r) => r.isCorrect).length;
    const result: SentenceBuildingResult = {
      totalQuestions: questions.length,
      correctCount,
      score: Math.round((correctCount / questions.length) * 100),
      answers: answerRecords,
      questions: questions,
    };

    // Include question source for results page display
    const resultWithSource = {
      ...result,
      questionSource: session?.source ?? 'fallback',
    };

    // Stash result for the results page
    sessionStorage.setItem('vp:sentence-building:result', JSON.stringify(resultWithSource));
    navigate('/practice/sentence-building/results');
  };

  const handleNext = () => {
    if (constructedWords.length === 0) return;
    if (isLast) {
      handleFinish();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleWordsChange = (newWordIds: string[]) => {
    if (!question) return;
    setAnswers((prev) => ({ ...prev, [question.id]: newWordIds }));
  };

  // Scroll to top whenever the question changes
  useEffect(() => {
    if (phase === 'test') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, phase]);

  // ── Intro screen ─────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <Breadcrumb
              items={[
                { label: 'Practice', path: '/practice' },
                { label: 'Sentence Building' },
              ]}
            />

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-inset ring-amber-200">
                  <Puzzle className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {skill.title} Practice
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {skill.title} Practice
                  </h1>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <p className="text-sm font-semibold text-slate-700">
                  Arrange words to form correct sentences. Click words to add them to your sentence.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill icon={ListChecks}>{SENTENCE_BUILDING_TOTAL_QUESTIONS} questions</Pill>
                  <Pill icon={Clock}>~{SENTENCE_BUILDING_ESTIMATED_MINUTES} minutes</Pill>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  A fresh set of 10 sentence-building questions is generated for every session.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  Read each scrambled word and arrange them into a grammatically correct sentence.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  Your constructed sentence is saved as you build it.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  Click words in your sentence to remove them.
                </li>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => startNewSession('ai')}
                  className="vp-btn-primary flex-1 justify-center"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate New Test
                </button>
                <button
                  type="button"
                  onClick={() => startNewSession('fallback')}
                  className="vp-btn-secondary flex-1 justify-center"
                >
                  Use Built-in Test
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── Loading screen ───────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-16 sm:py-24">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-50 ring-1 ring-inset ring-amber-200">
              <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              Generating your sentence-building test…
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Our AI is creating 10 fresh sentence-building questions. This
              usually takes 5–15 seconds.
            </p>
            <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-amber-500" />
            </div>
            <button
              type="button"
              onClick={() => {
                setPhase('intro');
                setLoadError(null);
              }}
              className="mt-8 text-sm font-medium text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline"
            >
              Cancel
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ── Error screen ─────────────────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-md">
            <Breadcrumb
              items={[
                { label: 'Practice', path: '/practice' },
                { label: 'Sentence Building' },
              ]}
            />
            <div className="mt-8 rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 ring-1 ring-inset ring-rose-200">
                  <AlertTriangle className="h-6 w-6 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Could not generate a new test
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {loadError ||
                      'Something went wrong while contacting the AI service.'}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    You can try again, or continue with the built-in practice
                    set as a fallback.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => startNewSession('ai')}
                  className="vp-btn-primary flex-1 justify-center"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => startNewSession('fallback')}
                  className="vp-btn-secondary flex-1 justify-center"
                >
                  Use Built-in Test
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPhase('intro');
                  setLoadError(null);
                }}
                className="mt-3 block w-full text-center text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                Back to intro
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── Test screen ──────────────────────────────────────────────────────────
  if (!session || !question) {
    return null;
  }
  const total = questions.length;
  const isFallback = session.source === 'fallback';

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-8 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <Breadcrumb
            items={[
              { label: 'Practice', path: '/practice' },
              { label: 'Sentence Building' },
            ]}
          />

          {/* Progress */}
          <div className="mt-6">
            <QuestionProgress
              current={currentIndex + 1}
              total={total}
              label="Sentence Building Practice"
              icon={Puzzle}
              iconColor="text-amber-600"
              iconBg="bg-amber-50"
              iconRing="ring-amber-200"
            />
          </div>

          {/* Question source indicator */}
          {isFallback && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <p>
                Using built-in practice questions. The AI generation service
                is currently unavailable.
              </p>
            </div>
          )}
          {!isFallback && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-700">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <p>AI-generated questions — fresh for this session.</p>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
            <p className="text-sm text-slate-700">
              <strong>Arrange the words</strong> to form a grammatically correct sentence.
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Click words in the "Words to Arrange" area to add them to your sentence. Click selected words in your sentence to remove them.
            </p>
          </div>

          {/* Sentence Builder */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Question {currentIndex + 1} of {total}
            </h2>
            <SentenceBuilder
              question={question}
              selectedWordIds={selectedWordIds}
              onWordsChange={handleWordsChange}
            />
          </div>

          {/* Navigation */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <TestNavigation
              current={currentIndex + 1}
              total={total}
              canGoBack={currentIndex > 0}
              hasAnswer={constructedWords.length > 0}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function Pill({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
      <Icon className="h-3.5 w-3.5 text-amber-600" />
      {children}
    </span>
  );
}