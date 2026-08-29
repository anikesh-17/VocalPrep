import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Headphones,
  ListChecks,
  Loader2,
  Play,
  RefreshCw,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import QuestionProgress from '../components/QuestionProgress';
import ListeningPlayer from '../components/ListeningPlayer';
import ListeningQuestion from '../components/ListeningQuestion';
import TestNavigation from '../components/TestNavigation';
import {
  LISTENING_QUESTIONS,
  LISTENING_ESTIMATED_MINUTES,
} from '../data/listeningQuestions';
import type { ListeningQuestion as ListeningQuestionType, ListeningResult } from '../types/listening';
import {
  AIRequestError,
  generateListeningSet,
  type AIGeneratedListeningSet,
} from '../services/ai';

type Phase = 'intro' | 'loading' | 'error' | 'test';
type QuestionSource = 'ai' | 'fallback';

interface SessionQuestions {
  source: QuestionSource;
  questions: ListeningQuestionType[];
  setId: string | null;
  /** The script to play via TTS for AI sessions. All questions in an AI
   *  session share the same script. */
  script: string;
  scene: string;
}

export default function ListeningTestPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('intro');
  const [session, setSession] = useState<SessionQuestions | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});

  // ── Start a new test session ─────────────────────────────────────────────
  const startNewSession = useCallback(
    async (mode: 'ai' | 'fallback') => {
      setCurrentIndex(0);
      setAnswers({});
      setLoadError(null);

      if (mode === 'fallback') {
        setSession({
          source: 'fallback',
          questions: LISTENING_QUESTIONS,
          setId: null,
          script: '',
          scene: 'Audio Clip',
        });
        setPhase('test');
        return;
      }

      setPhase('loading');
      try {
        const result: AIGeneratedListeningSet = await generateListeningSet();
        const normalised = normaliseQuestions(result);
        if (normalised.length < 1) {
          throw new Error('AI returned an empty question set.');
        }
        setSession({
          source: 'ai',
          questions: normalised,
          setId: result.set_id,
          script: result.set.script,
          scene: result.set.scene,
        });
        setPhase('test');
      } catch (err) {
        const message =
          err instanceof AIRequestError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Unknown error while generating the test.';
        setLoadError(message);
        setPhase('error');
      }
    },
    []
  );

  // ── Finish ──────────────────────────────────────────────────────────────
  const handleFinish = useCallback(() => {
    if (!session) return;
    const { questions } = session;
    const answerRecords = questions.map((q) => {
      const sel = answers[q.id] ?? null;
      return {
        questionId: q.id,
        selectedIndex: sel,
        isCorrect: sel !== null && sel === q.correctAnswer,
      };
    });
    const correctCount = answerRecords.filter((r) => r.isCorrect).length;
    const result: ListeningResult = {
      totalQuestions: questions.length,
      correctCount,
      score: Math.round((correctCount / questions.length) * 100),
      answers: answerRecords,
      questions,
      questionSource: session.source,
    };
    sessionStorage.setItem('vp:listening:result', JSON.stringify(result));
    navigate('/practice/listening/results');
  }, [answers, navigate, session]);

  const handleNext = useCallback(() => {
    if (!session) return;
    const isLast = currentIndex === session.questions.length - 1;
    if (isLast) {
      handleFinish();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, handleFinish, session]);

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleSelect = (idx: number) => {
    if (!session) return;
    setAnswers((prev) => ({
      ...prev,
      [session.questions[currentIndex].id]: idx,
    }));
  };

  useEffect(() => {
    if (phase === 'test' && session) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, phase, session]);

  // ── Intro screen ─────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <Breadcrumb
              items={[
                { label: 'Practice', path: '/practice' },
                { label: 'Listening' },
              ]}
            />

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 ring-1 ring-inset ring-violet-200">
                  <Play className="h-6 w-6 text-violet-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Listening Practice
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Listening Practice
                  </h1>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <p className="text-sm font-semibold text-slate-700">
                  Listen carefully to each audio clip and choose the best answer.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill icon={ListChecks}>
                    {LISTENING_QUESTIONS.length} questions
                  </Pill>
                  <Pill icon={Clock}>
                    ~{LISTENING_ESTIMATED_MINUTES} minutes
                  </Pill>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  A fresh script and questions are generated for every session.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  Each audio clip can be played as many times as you need.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  Your answers are saved automatically as you progress.
                </li>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => startNewSession('ai')}
                  className="vp-btn-primary flex-1 justify-center"
                >
                  Generate New Test
                  <Play className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/practice')}
                  className="vp-btn-secondary flex-1 justify-center"
                >
                  Back to Practice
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
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 ring-1 ring-inset ring-violet-200">
              <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              Generating your listening test…
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Our AI is creating a fresh script and 10 new questions. This usually
              takes 5–15 seconds.
            </p>
            <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-500" />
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
                { label: 'Listening' },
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
                    You can try again, or continue with the built-in practice set
                    as a fallback.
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

  // ── Test screen ─────────────────────────────────────────────────────────
  if (!session) {
    return null;
  }
  const { questions, source, script } = session;
  const question = questions[currentIndex];
  const selectedIndex = answers[question.id] ?? null;
  const isLast = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-8 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <Breadcrumb
            items={[
              { label: 'Practice', path: '/practice' },
              { label: 'Listening' },
            ]}
          />

          {/* Source badge */}
          {source === 'fallback' && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              Using built-in questions (AI unavailable)
            </div>
          )}

          {/* Progress */}
          <div className="mt-6">
            <QuestionProgress
              current={currentIndex + 1}
              total={questions.length}
              label="Listening Practice"
              icon={Headphones}
              iconColor="text-violet-600"
              iconBg="bg-violet-50"
              iconRing="ring-violet-200"
            />
          </div>

          {/* Audio player — scriptText prop enables TTS mode for AI sessions */}
          <div className="mt-6">
            <ListeningPlayer
              audioSrc={question.audioSrc}
              durationHintSeconds={question.durationHintSeconds}
              questionKey={`${question.id}-${currentIndex}`}
              scriptText={source === 'ai' ? script : undefined}
              label={session.scene}
            />
          </div>

          {/* Question + options */}
          <div className="mt-5">
            <ListeningQuestion
              question={question}
              selectedIndex={selectedIndex}
              onSelect={handleSelect}
            />
          </div>

          {/* Navigation */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <TestNavigation
              current={currentIndex + 1}
              total={questions.length}
              canGoBack={currentIndex > 0}
              hasAnswer={selectedIndex !== null}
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
      <Icon className="h-3.5 w-3.5 text-violet-600" />
      {children}
    </span>
  );
}

/**
 * Normalise the AI response into the strict ListeningQuestion shape.
 * Filters out any questions that fail to parse, and ensures option arrays
 * are exactly 4 items.
 */
function normaliseQuestions(
  result: AIGeneratedListeningSet
): ListeningQuestionType[] {
  const { set } = result;
  const out: ListeningQuestionType[] = [];
  set.questions.forEach((q, idx) => {
    if (
      typeof q.question !== 'string' ||
      q.question.trim().length === 0 ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      typeof q.correctAnswer !== 'number' ||
      q.correctAnswer < 0 ||
      q.correctAnswer > 3
    ) {
      return;
    }
    const cleanOptions = q.options.map((o) => String(o)) as [
      string,
      string,
      string,
      string,
    ];
    // Estimate audio duration from word count (~150 wpm normal speech).
    const words = set.script.trim().split(/\s+/).length;
    const estimatedSeconds = Math.max(15, Math.round((words / 150) * 60));
    out.push({
      id: `ai-l-${idx + 1}`,
      audioSrc: '', // empty → ListeningPlayer enters TTS mode
      durationHintSeconds: estimatedSeconds,
      scene: set.scene,
      transcript: set.script,
      question: q.question,
      options: cleanOptions,
      correctAnswer: q.correctAnswer,
      explanation: typeof q.explanation === 'string' ? q.explanation : '',
      type: typeof q.type === 'string' ? q.type : undefined,
    });
  });
  return out;
}
