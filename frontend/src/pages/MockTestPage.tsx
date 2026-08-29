import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen, Headphones, Mic, Puzzle, Clock, ListChecks, Play, CheckCircle2,
  Loader2, RefreshCw, AlertTriangle, Sparkles,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import QuestionProgress from '../components/QuestionProgress';
import ListeningPlayer from '../components/ListeningPlayer';
import MultipleChoiceQuestion from '../components/MultipleChoiceQuestion';
import SentenceBuilder from '../components/SentenceBuilder';
import SpeakingRecorder from '../components/SpeakingRecorder';
import TestNavigation from '../components/TestNavigation';
import MockTestTimer from '../components/MockTestTimer';
import MockTestSectionTransition from '../components/MockTestSectionTransition';
import MockTestConfirmationDialog from '../components/MockTestConfirmationDialog';
import {
  buildEmptyAnswers,
  buildMockTestQuestions,
  buildMockTestResult,
  buildMockTestQuestionsFromSets,
  getSectionForGlobalIndex,
  getSectionStartIndex,
  saveMockTestToProgress,
  toReadingQuestions,
  toListeningQuestions,
  toSpeakingPrompts,
  toSentenceBuildingQuestions,
  type AIMockTestSets,
} from '../data/mockTestQuestions';
import {
  MOCK_TEST_SECTION_ORDER,
  MOCK_TEST_SECTION_COUNTS,
  MOCK_TEST_SECTION_LABELS,
  MOCK_TEST_TIME_LIMIT_SECONDS,
  MOCK_TEST_TOTAL_QUESTIONS,
  type MockTestSection,
  type MockTestQuestion,
  type MockTestAnswers,
  type MockTestResult,
  type MockTestSpeakingResponse,
} from '../types/mockTest';
import type { SentenceBuildingQuestion } from '../types/sentenceBuilding';
import type { SpeakingPrompt } from '../types/speaking';
import {
  AIRequestError,
  generateMockTestSet,
} from '../services/ai';
import type { AIGeneratedMockTestSet } from '../services/ai';

type Phase = 'intro' | 'loading' | 'error' | 'test' | 'transition' | 'confirm-submit' | 'submitted';
type QuestionSource = 'ai' | 'fallback';

interface SessionData {
  source: QuestionSource;
  questions: MockTestQuestion[];
}

const SECTION_ICONS: Record<MockTestSection, { icon: typeof BookOpen; color: string; bg: string; ring: string; text: string }> = {
  'reading': { icon: BookOpen, color: 'sky', bg: 'bg-sky-50', ring: 'ring-sky-200', text: 'text-sky-600' },
  'listening': { icon: Headphones, color: 'violet', bg: 'bg-violet-50', ring: 'ring-violet-200', text: 'text-violet-600' },
  'speaking': { icon: Mic, color: 'rose', bg: 'bg-rose-50', ring: 'ring-rose-200', text: 'text-rose-600' },
  'sentence-building': { icon: Puzzle, color: 'amber', bg: 'bg-amber-50', ring: 'ring-amber-200', text: 'text-amber-600' },
};

function getNextSection(section: MockTestSection): MockTestSection | null {
  const idx = MOCK_TEST_SECTION_ORDER.indexOf(section);
  return idx < MOCK_TEST_SECTION_ORDER.length - 1 ? MOCK_TEST_SECTION_ORDER[idx + 1] : null;
}

function computeSectionScorePreview(section: MockTestSection, answers: MockTestAnswers, questions: MockTestQuestion[]): number {
  if (section === 'reading') {
    let correct = 0;
    questions
      .filter((q) => q.type === 'reading')
      .forEach((q) => {
        const sel = answers.reading[q.data.id];
        if (sel === q.data.correctAnswer) correct++;
      });
    return Math.round((correct / questions.filter((q) => q.type === 'reading').length) * 100);
  }
  if (section === 'listening') {
    let correct = 0;
    questions
      .filter((q) => q.type === 'listening')
      .forEach((q) => {
        const sel = answers.listening[q.data.id];
        if (sel === q.data.correctAnswer) correct++;
      });
    return Math.round((correct / questions.filter((q) => q.type === 'listening').length) * 100);
  }
  if (section === 'speaking') {
    const responses = Object.values(answers.speaking).filter(
      (r): r is MockTestSpeakingResponse => r !== null && r !== undefined && r.durationSeconds > 0
    );
    if (responses.length === 0) return 0;
    const avg =
      responses.reduce(
        (s, r) => s + (r.fluencyScore + r.vocabularyScore + r.grammarScore + r.completionScore) / 4,
        0
      ) / responses.length;
    return Math.round(avg);
  }
  // sentence-building
  let correct = 0;
  questions
    .filter((q) => q.type === 'sentence-building')
    .forEach((q) => {
      const a = answers['sentence-building'][q.data.id];
      if (!a) return;
      const normalize = (s: string) =>
        s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
      const text = q.data.scrambledWords
        .filter((w) => a.constructedSentenceWords.includes(w.id))
        .map((w) => w.text)
        .join(' ');
      if (normalize(text) === normalize(q.data.correctSentence)) correct++;
    });
  return Math.round((correct / questions.filter((q) => q.type === 'sentence-building').length) * 100);
}

function convertAiResponse(result: AIGeneratedMockTestSet): AIMockTestSets {
  const raw = result.set;
  return {
    reading: raw.reading
      ? toReadingQuestions(raw.reading.questions)
      : null,
    listening: raw.listening
      ? toListeningQuestions(raw.listening.scene, raw.listening.script, raw.listening.questions)
      : null,
    speaking: raw.speaking
      ? toSpeakingPrompts(raw.speaking.questions)
      : null,
    'sentence-building': raw['sentence-building']
      ? toSentenceBuildingQuestions(raw['sentence-building'].questions)
      : null,
  };
}

function Pill({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
      <Icon className="h-3.5 w-3.5 text-blue-600" />
      {children}
    </span>
  );
}

export default function MockTestPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [phase, setPhase] = useState<Phase>('intro');
  const [session, setSession] = useState<SessionData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [globalIndex, setGlobalIndex] = useState(0);
  const [answers, setAnswers] = useState<MockTestAnswers>(() => buildEmptyAnswers());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [transitionData, setTransitionData] = useState<{
    completedSection: MockTestSection;
    completedScore: number;
  } | null>(null);

  const questions = session?.questions ?? buildMockTestQuestions();
  const currentQ: MockTestQuestion | undefined = questions[globalIndex];
  const currentSection: MockTestSection = currentQ
    ? getSectionForGlobalIndex(globalIndex)
    : 'reading';
  const sectionIndex = currentQ ? currentQ.sectionIndex : 0;
  const sectionCount = MOCK_TEST_SECTION_COUNTS[currentSection];
  const isLastInSection = sectionIndex === sectionCount - 1;
  const isLastGlobal = globalIndex === questions.length - 1;
  const currentAnswer: unknown = currentQ ? (answers[currentQ.type] as Record<string, unknown>)[currentQ.data.id] ?? null : null;

  // promptIdRef prevents stale speaking callbacks from writing to the wrong question
  const promptIdRef = useRef<string>('');
  useEffect(() => {
    if (currentQ?.type === 'speaking') promptIdRef.current = currentQ.data.id;
  }, [currentQ]);

  const handleTimerTick = useCallback((elapsed: number) => {
    setElapsedSeconds(elapsed);
  }, []);

  const submitTestRef = useRef<(time: number) => void>(() => {});
  const submitTest = useCallback(
    (timeUsed: number) => {
      setTimerActive(false);

      // Extract AI sets from session questions (if running an AI test).
      let aiSets: AIMockTestSets | null = null;
      if (session && session.source === 'ai') {
        aiSets = {
          reading: session.questions
            .filter((q) => q.type === 'reading')
            .map((q) => q.data) as never,
          listening: session.questions
            .filter((q) => q.type === 'listening')
            .map((q) => q.data) as never,
          speaking: session.questions
            .filter((q) => q.type === 'speaking')
            .map((q) => q.data) as never,
          'sentence-building': session.questions
            .filter((q) => q.type === 'sentence-building')
            .map((q) => q.data) as never,
        };
      }

      // Build result (scoring uses the AI sets when available).
      const baseResult = buildMockTestResult(answers, timeUsed, aiSets ?? undefined);
      const finalResult: MockTestResult = {
        ...baseResult,
        questionSource: session && session.source === 'ai' ? 'ai' : 'fallback',
      };

      saveMockTestToProgress(finalResult);

      // Persist the questions alongside the result so the results page
      // can show the actual questions the user just answered.
      const payload = {
        result: finalResult,
        questions: session && session.source === 'ai' ? session.questions : null,
      };
      sessionStorage.setItem('vp:mock-test:result', JSON.stringify(payload));
      setPhase('submitted');
    },
    [answers, session]
  );
  useEffect(() => { submitTestRef.current = submitTest; }, [submitTest]);

  const handleTimeUp = useCallback(() => {
    if (phase === 'test') submitTest(0);
  }, [phase, submitTest]);

  const setReadingAnswer = useCallback((questionId: string, selectedIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      reading: { ...prev.reading, [questionId]: selectedIndex },
    }));
  }, []);

  const setListeningAnswer = useCallback((questionId: string, selectedIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      listening: { ...prev.listening, [questionId]: selectedIndex },
    }));
  }, []);

  const setSentenceBuildingAnswer = useCallback((questionId: string, wordIds: string[]) => {
    const q: SentenceBuildingQuestion | undefined = questions
      .filter((x) => x.type === 'sentence-building')
      .find((x) => x.data.id === questionId)?.data as SentenceBuildingQuestion | undefined;
    if (!q) return;
    const constructedText = q.scrambledWords
      .filter((w) => wordIds.includes(w.id))
      .map((w) => w.text)
      .join(' ');
    const normalize = (s: string) =>
      s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
    const isCorrect = normalize(constructedText) === normalize(q.correctSentence);
    setAnswers((prev) => ({
      ...prev,
      'sentence-building': {
        ...prev['sentence-building'],
        [questionId]: {
          constructedSentenceWords: wordIds,
          constructedSentenceText: constructedText,
          isCorrect,
        },
      },
    }));
  }, [questions]);

  const handleSpeakingComplete = useCallback(
    async (blob: Blob, duration: number) => {
      const targetPromptId = promptIdRef.current;
      const targetPrompt: SpeakingPrompt | undefined = questions
        .filter((q) => q.type === 'speaking')
        .find((q) => q.data.id === targetPromptId)?.data as SpeakingPrompt | undefined;
      if (!targetPrompt) return;

      let storedUrl = '';
      let isFallback = false;
      if (blob.type === 'text/plain') {
        storedUrl = await blob.text();
        isFallback = true;
      } else {
        storedUrl = URL.createObjectURL(blob);
      }

      const wordCount = isFallback
        ? storedUrl.split(/\s+/).filter(Boolean).length
        : Math.ceil(duration * 2.5);
      const completionScore = Math.min(100, Math.round((wordCount / 100) * 100));
      const fluencyScore = Math.min(100, Math.round((duration / targetPrompt.estimatedTimeSeconds) * 80 + completionScore / 5));
      const uniqueWords = isFallback ? new Set(storedUrl.toLowerCase().split(/\s+/)).size : Math.round(wordCount * 0.6);
      const vocabScore = Math.min(100, Math.round((uniqueWords / Math.max(wordCount, 1)) * 150 + 40));
      let grammarScore = 70;
      if (isFallback) {
        const sentences = storedUrl.split(/[.!?]+/).filter(Boolean);
        const avgWordsPerSentence = sentences.length > 0 ? wordCount / sentences.length : 0;
        if (avgWordsPerSentence >= 8 && avgWordsPerSentence <= 25) grammarScore += 15;
        if (/\b(their|there|they're)\b/gi.test(storedUrl)) grammarScore -= 10;
        if (/\b(your|you're)\b/gi.test(storedUrl)) grammarScore -= 10;
        grammarScore = Math.max(30, Math.min(100, grammarScore));
      }

      const response: MockTestSpeakingResponse = {
        url: storedUrl,
        isFallback,
        durationSeconds: duration,
        timestamp: Date.now(),
        wordCount,
        fluencyScore,
        vocabularyScore: vocabScore,
        grammarScore,
        completionScore,
      };

      setAnswers((prev) => ({
        ...prev,
        speaking: { ...prev.speaking, [targetPromptId]: response },
      }));
    },
    [questions]
  );

  // Determine if the current question has an answer
  const hasCurrentAnswer = (() => {
    if (!currentQ) return false;
    if (currentQ.type === 'reading') return typeof currentAnswer === 'number';
    if (currentQ.type === 'listening') return typeof currentAnswer === 'number';
    if (currentQ.type === 'speaking') {
      const r = currentAnswer as MockTestSpeakingResponse | null;
      return !!r && r.durationSeconds > 0;
    }
    if (currentQ.type === 'sentence-building') {
      const a = currentAnswer as { constructedSentenceWords?: string[] } | null;
      return !!a && Array.isArray(a.constructedSentenceWords) && a.constructedSentenceWords.length > 0;
    }
    return false;
  })();

  const handlePrevious = () => {
    if (globalIndex > 0) setGlobalIndex((i) => i - 1);
  };

  const handleNext = () => {
    if (!hasCurrentAnswer) return;
    if (isLastGlobal) {
      setPhase('confirm-submit');
    } else if (isLastInSection) {
      const sectionScore = computeSectionScorePreview(currentSection, answers, questions);
      setTransitionData({ completedSection: currentSection, completedScore: sectionScore });
      setPhase('transition');
    } else {
      setGlobalIndex((i) => i + 1);
    }
  };

  const handleTransitionContinue = () => {
    if (!transitionData) return;
    const nextSection = getNextSection(transitionData.completedSection);
    if (!nextSection) {
      submitTest(elapsedSeconds);
      return;
    }
    const nextStart = getSectionStartIndex(nextSection);
    setTransitionData(null);
    setGlobalIndex(nextStart);
    setPhase('test');
  };

  const handleConfirmSubmit = () => {
    submitTest(elapsedSeconds);
  };

  const handleCancelSubmit = () => {
    setPhase('test');
  };

  // ── Start a new test (AI or fallback) ────────────────────────────────────
  const startNewSession = async (mode: 'ai' | 'fallback') => {
    setGlobalIndex(0);
    setAnswers(buildEmptyAnswers());
    setTransitionData(null);
    setLoadError(null);

    if (mode === 'fallback') {
      setSession({
        source: 'fallback',
        questions: buildMockTestQuestions(),
      });
      setPhase('test');
      setTimerActive(true);
      return;
    }

    // AI mode
    setPhase('loading');
    try {
      const result: AIGeneratedMockTestSet = await generateMockTestSet();
      const aiSets = convertAiResponse(result);
      const allFallback =
        !aiSets.reading &&
        !aiSets.listening &&
        !aiSets.speaking &&
        !aiSets['sentence-building'];

      if (allFallback) {
        throw new Error(
          'AI could not generate any sections. Please try again or use the built-in test.'
        );
      }

      const aiQuestions = buildMockTestQuestionsFromSets(aiSets);
      setSession({ source: 'ai', questions: aiQuestions });
      setPhase('test');
      setTimerActive(true);
    } catch (err) {
      const message =
        err instanceof AIRequestError
          ? err.message
          : 'Something went wrong while generating the mock test.';
      setLoadError(message);
      setPhase('error');
    }
  };

  // Navigate to results after submission
  useEffect(() => {
    if (phase === 'submitted') {
      navigate('/mock-test/results');
    }
  }, [phase, navigate]);

  // Auto-start a new AI test when arriving with ?autostart=ai (Practice Again flow)
  // startNewSession is defined below; we reference it by mutating a ref to avoid
  // the "react-hooks/exhaustive-deps" false positive since we intentionally only
  // want this to fire once on mount.
  const autoStartRef = useRef<'ai' | 'fallback' | null>(
    searchParams.get('autostart') === 'ai' ? 'ai' : null
  );
  useEffect(() => {
    const mode = autoStartRef.current;
    if (!mode) return;
    autoStartRef.current = null; // clear so subsequent renders don't re-trigger
    void startNewSession(mode);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'test') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [globalIndex, phase]);

  // ── Intro ──────────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <Breadcrumb items={[{ label: 'Practice', path: '/practice' }, { label: 'Mock Test' }]} />

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6 text-white">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Full Assessment</p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Mock Test</h1>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <p className="text-sm font-semibold text-slate-700">
                  Complete a full English communication assessment combining all four skills.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill icon={ListChecks}>{MOCK_TEST_TOTAL_QUESTIONS} items</Pill>
                  <Pill icon={Clock}>40 minutes</Pill>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {MOCK_TEST_SECTION_ORDER.map((section) => {
                  const { icon: Icon, bg, text } = SECTION_ICONS[section];
                  return (
                    <div key={section} className={`flex items-center gap-2.5 rounded-xl border border-slate-200 ${bg} p-3`}>
                      <Icon className={`h-5 w-5 shrink-0 ${text}`} />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{MOCK_TEST_SECTION_LABELS[section]}</p>
                        <p className="text-xs text-slate-500">{MOCK_TEST_SECTION_COUNTS[section]} items</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2 text-sm text-slate-600">
                {[
                  'Complete all four sections in order: Reading, Listening, Speaking, Sentence Building.',
                  'Your answers are saved automatically as you progress through each question.',
                  'The test is timed. Manage your time wisely across all sections.',
                  'Results are shown immediately after submission.',
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                    {text}
                  </li>
                ))}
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

  // ── Loading ──────────────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-16 sm:py-24">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50 ring-1 ring-inset ring-blue-200">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              Generating your mock test…
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Our AI is creating 4 sections of fresh questions. This usually takes
              15–30 seconds.
            </p>
            <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-blue-500" />
            </div>
            <button
              type="button"
              onClick={() => { setPhase('intro'); setLoadError(null); }}
              className="mt-8 text-sm font-medium text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline"
            >
              Cancel
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-md">
            <Breadcrumb items={[{ label: 'Practice', path: '/practice' }, { label: 'Mock Test' }]} />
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
                    {loadError || 'Something went wrong while contacting the AI service.'}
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
                onClick={() => { setPhase('intro'); setLoadError(null); }}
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

  // ── Section Transition ───────────────────────────────────────────────────
  if (phase === 'transition' && transitionData) {
    const nextSection = getNextSection(transitionData.completedSection);
    if (nextSection === null) {
      submitTest(elapsedSeconds);
      return null;
    }
    const colorMap: Record<MockTestSection, 'sky' | 'violet' | 'rose' | 'amber'> = {
      'reading': 'sky', 'listening': 'violet', 'speaking': 'rose', 'sentence-building': 'amber',
    };
    const { icon: Icon } = SECTION_ICONS[nextSection];
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-16 sm:py-20">
          <div className="mx-auto max-w-md">
            <MockTestSectionTransition
              completedSection={transitionData.completedSection}
              completedScore={transitionData.completedScore}
              nextSection={nextSection}
              onContinue={handleTransitionContinue}
              icon={Icon}
              color={colorMap[nextSection]}
            />
          </div>
        </main>
      </div>
    );
  }

  // ── Confirm Submit ────────────────────────────────────────────────────────
  if (phase === 'confirm-submit') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-16 sm:py-20">
          <MockTestConfirmationDialog
            onConfirm={handleConfirmSubmit}
            onCancel={handleCancelSubmit}
          />
        </main>
      </div>
    );
  }

  if (phase === 'submitted') return null;

  if (phase !== 'test' || !currentQ) return null;

  const { icon: SectionIcon, bg, ring, text } = SECTION_ICONS[currentSection];
  const isFallback = !session || session.source === 'fallback';

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-8 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${bg} ring-1 ring-inset ${ring}`}>
                <SectionIcon className={`h-4 w-4 ${text}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Mock Test</p>
                <p className="text-sm font-semibold text-slate-800">{MOCK_TEST_SECTION_LABELS[currentSection]}</p>
              </div>
            </div>
            <MockTestTimer
              totalSeconds={MOCK_TEST_TIME_LIMIT_SECONDS}
              onTick={handleTimerTick}
              onTimeUp={handleTimeUp}
              active={timerActive}
            />
          </div>

          <div className="mt-4">
            <QuestionProgress
              current={globalIndex + 1}
              total={MOCK_TEST_TOTAL_QUESTIONS}
              label={`Mock Test — ${MOCK_TEST_SECTION_LABELS[currentSection]}`}
              icon={SectionIcon}
              iconColor={text}
              iconBg={bg}
              iconRing={ring}
            />
          </div>

          {/* Question source indicator */}
          {!isFallback && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-700">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <p>AI-generated mock test — fresh questions for this session.</p>
            </div>
          )}
          {isFallback && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <p>Built-in test — AI generation was unavailable.</p>
            </div>
          )}

          {/* READING */}
          {currentQ.type === 'reading' && (
            <>
              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-7">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <BookOpen className="h-3.5 w-3.5 text-sky-600" />
                    Reading Passage
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-200">
                    Q{currentQ.sectionIndex + 1}
                  </span>
                </div>
                <div className="px-5 py-6 sm:px-7 sm:py-7">
                  <p className="text-base leading-7 text-slate-800 sm:text-lg sm:leading-8">
                    {currentQ.data.passage}
                  </p>
                </div>
              </div>
              <div className="mt-5">
                <MultipleChoiceQuestion
                  question={{
                    id: currentQ.data.id,
                    passage: '',
                    question: currentQ.data.question,
                    options: currentQ.data.options,
                    correctAnswer: currentQ.data.correctAnswer,
                    explanation: currentQ.data.explanation,
                    type: currentQ.data.type,
                  }}
                  selectedIndex={answers.reading[currentQ.data.id] ?? null}
                  onSelect={(idx) => setReadingAnswer(currentQ.data.id, idx)}
                />
              </div>
            </>
          )}

          {/* LISTENING */}
          {currentQ.type === 'listening' && (
            <>
              <div className="mt-6">
                <ListeningPlayer
                  audioSrc={currentQ.data.audioSrc}
                  durationHintSeconds={currentQ.data.durationHintSeconds}
                  questionKey={`${currentQ.data.id}-${globalIndex}`}
                />
              </div>
              <div className="mt-5">
                <MultipleChoiceQuestion
                  question={{
                    id: currentQ.data.id,
                    passage: currentQ.data.scene,
                    question: currentQ.data.question,
                    options: currentQ.data.options,
                    correctAnswer: currentQ.data.correctAnswer,
                    explanation: currentQ.data.explanation,
                    type: currentQ.data.type,
                  }}
                  selectedIndex={answers.listening[currentQ.data.id] ?? null}
                  onSelect={(idx) => setListeningAnswer(currentQ.data.id, idx)}
                />
              </div>
            </>
          )}

          {/* SPEAKING */}
          {currentQ.type === 'speaking' && (
            <>
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                    {currentQ.data.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    Time limit: {currentQ.data.estimatedTimeSeconds}s
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{currentQ.data.prompt}</h2>
                {currentQ.data.explanation && (
                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Tips</p>
                    <p className="mt-1.5 text-sm text-slate-700">{currentQ.data.explanation}</p>
                  </div>
                )}
              </div>
              <div className="mt-6">
                <SpeakingRecorder
                  key={currentQ.data.id}
                  questionId={currentQ.data.id}
                  onRecordingComplete={handleSpeakingComplete}
                  maxDurationSeconds={currentQ.data.estimatedTimeSeconds}
                  initialRecording={
                    answers.speaking[currentQ.data.id]
                      ? {
                          url: answers.speaking[currentQ.data.id]!.url,
                          isFallback: answers.speaking[currentQ.data.id]!.isFallback,
                          durationSeconds: answers.speaking[currentQ.data.id]!.durationSeconds,
                        }
                      : null
                  }
                />
              </div>
            </>
          )}

          {/* SENTENCE BUILDING */}
          {currentQ.type === 'sentence-building' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                  Sentence Building
                </span>
                <span className="text-xs text-slate-500">
                  Question {currentQ.sectionIndex + 1} of {MOCK_TEST_SECTION_COUNTS['sentence-building']}
                </span>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4 mb-4">
                <p className="text-sm text-slate-700">
                  <strong>Arrange the words</strong> to form a grammatically correct sentence.
                </p>
              </div>
              <SentenceBuilder
                question={currentQ.data}
                selectedWordIds={
                  answers['sentence-building'][currentQ.data.id]?.constructedSentenceWords ?? []
                }
                onWordsChange={(ids) => setSentenceBuildingAnswer(currentQ.data.id, ids)}
              />
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <TestNavigation
              current={globalIndex + 1}
              total={MOCK_TEST_TOTAL_QUESTIONS}
              canGoBack={globalIndex > 0}
              hasAnswer={hasCurrentAnswer}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
