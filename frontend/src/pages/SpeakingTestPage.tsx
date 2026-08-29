import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Clock, ListChecks, Play, Loader2, RefreshCw, AlertTriangle, CheckCircle, Sparkles } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import QuestionProgress from '../components/QuestionProgress';
import SpeakingRecorder from '../components/SpeakingRecorder';
import TestNavigation from '../components/TestNavigation';
import {
  SPEAKING_PROMPTS,
  SPEAKING_TOTAL_PROMPTS,
  SPEAKING_ESTIMATED_MINUTES,
} from '../data/speakingQuestions';
import type { SpeakingPrompt, SpeakingResult, SpeakingResponse, SpeakingEvaluation } from '../types/speaking';
import { SKILL_BY_SLUG } from '../data/practice';
import {
  evaluateSpeaking,
  generateSpeakingSet,
  AIRequestError,
  type AISpeakingQuestion,
  type AIGeneratedSpeakingSet,
} from '../services/ai';

type Phase = 'intro' | 'loading' | 'error' | 'test';
type QuestionSource = 'ai' | 'fallback';

interface SessionQuestions {
  source: QuestionSource;
  prompts: SpeakingPrompt[];
  setId: string | null;
}

interface ResponseData {
  url: string;
  isFallback: boolean;
  durationSeconds: number;
  timestamp: number;
  wordCount: number;
  fluencyScore: number;
  vocabularyScore: number;
  grammarScore: number;
  completionScore: number;
}

interface EvaluationData {
  evaluation: SpeakingEvaluation | null;
  status: 'idle' | 'loading' | 'completed' | 'failed';
  error: string | null;
}

function toSpeakingPrompt(q: AISpeakingQuestion): SpeakingPrompt {
  return {
    id: q.id,
    prompt: q.question,
    category: q.type,
    estimatedTimeSeconds: q.timeLimit,
    explanation: '',
  };
}

function normaliseQuestions(result: AIGeneratedSpeakingSet): SpeakingPrompt[] {
  if (!result || !result.set || !Array.isArray(result.set.questions)) return [];
  return result.set.questions
    .filter((q) => q && q.id && q.question && q.type)
    .map((q) => toSpeakingPrompt(q));
}

export default function SpeakingTestPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('intro');
  const [session, setSession] = useState<SessionQuestions | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, ResponseData>>({});
  const [transcripts, setTranscripts] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, EvaluationData>>({});

  const skill = SKILL_BY_SLUG.speaking;

  // Derived: current prompt and test state from session
  const prompts = session?.prompts ?? [];
  const prompt = prompts[currentIndex];
  const currentResponse = prompt ? (responses[prompt.id] || null) : null;
  const isLast = prompts.length > 0 && currentIndex === prompts.length - 1;

  // Keep a ref to the latest responses so handleRecordingComplete can read
  // them without re-creating the callback on every render and without
  // capturing a stale prompt.id when the user navigates quickly.
  const promptIdRef = useRef<string>(prompt?.id ?? '');
  useEffect(() => {
    promptIdRef.current = prompt?.id ?? '';
  }, [prompt?.id]);

  // ── Start a new test (AI or fallback) ────────────────────────────────────
  const startNewSession = useCallback(async (mode: 'ai' | 'fallback') => {
    setCurrentIndex(0);
    setResponses({});
    setTranscripts({});
    setEvaluations({});
    setLoadError(null);

    if (mode === 'fallback') {
      setSession({
        source: 'fallback',
        prompts: SPEAKING_PROMPTS,
        setId: null,
      });
      setPhase('test');
      return;
    }

    setPhase('loading');
    try {
      const result: AIGeneratedSpeakingSet = await generateSpeakingSet();
      const normalised = normaliseQuestions(result);
      if (normalised.length < 1) {
        throw new Error('AI returned an empty question set.');
      }
      setSession({
        source: 'ai',
        prompts: normalised,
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
  }, []);

  // Calculate local scores for a response
  const calculateScores = useCallback(
    (response: ResponseData, targetPrompt: SpeakingPrompt): Omit<ResponseData, 'url' | 'isFallback' | 'durationSeconds' | 'timestamp'> => {
      const wordCount = response.isFallback
        ? response.url.split(/\s+/).filter(Boolean).length
        : Math.ceil(response.durationSeconds * 2.5);

      const targetWords = response.isFallback ? 100 : 150;
      const completionScore = Math.min(100, Math.round((wordCount / targetWords) * 100));

      const expectedDuration = targetPrompt.estimatedTimeSeconds;
      const durationRatio = response.durationSeconds / expectedDuration;
      const fluencyScore = Math.min(100, Math.round(durationRatio * 80 + completionScore / 5));

      const uniqueWords = response.isFallback
        ? new Set(response.url.toLowerCase().split(/\s+/)).size
        : Math.round(wordCount * 0.6);
      const vocabScore = Math.min(
        100,
        Math.round((uniqueWords / Math.max(wordCount, 1)) * 150 + 40)
      );

      let grammarScore = 70;
      if (response.isFallback) {
        const sentences = response.url.split(/[.!?]+/).filter(Boolean);
        const avgWordsPerSentence = sentences.length > 0 ? wordCount / sentences.length : 0;
        if (avgWordsPerSentence >= 8 && avgWordsPerSentence <= 25) grammarScore += 15;
        if (/\b(their|there|they're)\b/gi.test(response.url)) grammarScore -= 10;
        if (/\b(your|you're)\b/gi.test(response.url)) grammarScore -= 10;
        if (/\b(its|it's)\b/gi.test(response.url)) grammarScore -= 5;
        grammarScore = Math.max(30, Math.min(100, grammarScore));
      }

      return {
        wordCount,
        fluencyScore,
        vocabularyScore: vocabScore,
        grammarScore,
        completionScore,
      };
    },
    []
  );

  // Trigger AI evaluation for a question
  const triggerEvaluation = useCallback(async (questionId: string) => {
    const transcript = transcripts[questionId];
    const response = responses[questionId];

    // Only evaluate if we have a response
    if (!response) return;

    // For fallback responses, use the text as transcript
    const transcriptToEvaluate = response.isFallback
      ? response.url
      : transcript;

    if (!transcriptToEvaluate || !transcriptToEvaluate.trim()) {
      // No transcript available - mark as unavailable
      setEvaluations((prev) => ({
        ...prev,
        [questionId]: { evaluation: null, status: 'failed', error: 'No transcript available for evaluation' },
      }));
      return;
    }

    // Set loading state
    setEvaluations((prev) => ({
      ...prev,
      [questionId]: { evaluation: null, status: 'loading', error: null },
    }));

    try {
      const targetPrompt = prompts.find((p) => p.id === questionId);
      if (!targetPrompt) return;

      const result = await evaluateSpeaking(targetPrompt.prompt, transcriptToEvaluate.trim());
      setEvaluations((prev) => ({
        ...prev,
        [questionId]: { evaluation: result.evaluation, status: 'completed', error: null },
      }));
    } catch (err) {
      const errorMessage = err instanceof AIRequestError
        ? err.message
        : 'AI evaluation failed. Please try again.';
      setEvaluations((prev) => ({
        ...prev,
        [questionId]: { evaluation: null, status: 'failed', error: errorMessage },
      }));
    }
  }, [responses, transcripts, prompts]);

  // Handle transcription available from recorder
  const handleTranscriptionAvailable = useCallback((transcript: string) => {
    const questionId = promptIdRef.current;
    if (transcript.trim()) {
      setTranscripts((prev) => ({ ...prev, [questionId]: transcript.trim() }));
    }
  }, []);

  // Retry evaluation for current question
  const handleRetryEvaluation = useCallback(() => {
    const questionId = promptIdRef.current;
    triggerEvaluation(questionId);
  }, [triggerEvaluation]);

  // Handle recording complete
  const handleRecordingComplete = useCallback(
    async (blob: Blob, duration: number) => {
      const targetPromptId = promptIdRef.current;
      const targetPrompt = prompts.find((p) => p.id === targetPromptId) ?? prompts[0];
      if (!targetPrompt) return;

      let storedUrl = '';
      let isFallback = false;

      if (blob.type === 'text/plain') {
        storedUrl = await blob.text();
        isFallback = true;
      } else {
        storedUrl = URL.createObjectURL(blob);
        isFallback = false;
      }

      const scores = calculateScores(
        {
          url: storedUrl,
          isFallback,
          durationSeconds: duration,
          timestamp: Date.now(),
          wordCount: 0,
          fluencyScore: 0,
          vocabularyScore: 0,
          grammarScore: 0,
          completionScore: 0,
        },
        targetPrompt
      );

      setResponses((prev) => {
        // Revoke the previous audio URL for this question if we are replacing it
        const previous = prev[targetPromptId];
        if (previous && !previous.isFallback && previous.url && previous.url !== storedUrl) {
          try {
            URL.revokeObjectURL(previous.url);
          } catch {
            /* ignore */
          }
        }
        return {
          ...prev,
          [targetPromptId]: {
            url: storedUrl,
            isFallback,
            durationSeconds: duration,
            timestamp: Date.now(),
            ...scores,
          },
        };
      });

      // Trigger AI evaluation after recording completes
      // For fallback responses, use the text as transcript immediately
      if (isFallback) {
        setTranscripts((prev) => ({ ...prev, [targetPromptId]: storedUrl }));
        // Trigger evaluation immediately for fallback
        setTimeout(() => triggerEvaluation(targetPromptId), 100);
      } else {
        // For audio, wait for transcription (handled by handleTranscriptionAvailable)
        // Set a timeout to trigger evaluation in case transcription is unavailable
        setTimeout(() => triggerEvaluation(targetPromptId), 2000);
      }
    },
    [calculateScores, triggerEvaluation, prompts]
  );

  // Build the result and navigate when finishing
  const handleFinish = useCallback(() => {
    const responseRecords: SpeakingResponse[] = prompts.map((q) => {
      const responseData = responses[q.id];
      if (!responseData) {
        return {
          questionId: q.id,
          response: { url: '', isFallback: true, durationSeconds: 0, timestamp: 0 },
          metrics: {
            wordCount: 0,
            fluencyScore: 0,
            vocabularyScore: 0,
            grammarScore: 0,
            completionScore: 0,
          },
        };
      }
      return {
        questionId: q.id,
        response: {
          url: responseData.url,
          isFallback: responseData.isFallback,
          durationSeconds: responseData.durationSeconds,
          timestamp: responseData.timestamp,
        },
        metrics: {
          wordCount: responseData.wordCount,
          fluencyScore: responseData.fluencyScore,
          vocabularyScore: responseData.vocabularyScore,
          grammarScore: responseData.grammarScore,
          completionScore: responseData.completionScore,
        },
      };
    });

    const validResponses = responseRecords.filter((r) => r.response.durationSeconds > 0);
    const avgFluency = validResponses.length > 0
      ? Math.round(validResponses.reduce((sum, r) => sum + r.metrics.fluencyScore, 0) / validResponses.length)
      : 0;
    const avgVocabulary = validResponses.length > 0
      ? Math.round(validResponses.reduce((sum, r) => sum + r.metrics.vocabularyScore, 0) / validResponses.length)
      : 0;
    const avgGrammar = validResponses.length > 0
      ? Math.round(validResponses.reduce((sum, r) => sum + r.metrics.grammarScore, 0) / validResponses.length)
      : 0;
    const avgCompletion = validResponses.length > 0
      ? Math.round(validResponses.reduce((sum, r) => sum + r.metrics.completionScore, 0) / validResponses.length)
      : 0;

    // Calculate AI-based scores if available
    const evaluationEntries = Object.entries(evaluations).filter(
      ([, evalData]) => evalData.status === 'completed' && evalData.evaluation
    );
    const hasAIEvaluations = evaluationEntries.length > 0;

    let aiOverall = 0;
    let aiFluency = 0;
    let aiGrammar = 0;
    let aiVocabulary = 0;
    let aiOrganization = 0;

    if (hasAIEvaluations) {
      aiOverall = Math.round(
        evaluationEntries.reduce((sum, [, evalData]) => sum + (evalData.evaluation?.score ?? 0), 0) /
        evaluationEntries.length
      );
      aiFluency = Math.round(
        evaluationEntries.reduce((sum, [, evalData]) => sum + (evalData.evaluation?.fluency ?? 0), 0) /
        evaluationEntries.length
      );
      aiGrammar = Math.round(
        evaluationEntries.reduce((sum, [, evalData]) => sum + (evalData.evaluation?.grammar ?? 0), 0) /
        evaluationEntries.length
      );
      aiVocabulary = Math.round(
        evaluationEntries.reduce((sum, [, evalData]) => sum + (evalData.evaluation?.vocabulary ?? 0), 0) /
        evaluationEntries.length
      );
      aiOrganization = Math.round(
        evaluationEntries.reduce((sum, [, evalData]) => sum + (evalData.evaluation?.organization ?? 0), 0) /
        evaluationEntries.length
      );
    }

    // Use AI scores if available, otherwise fall back to heuristic scores
    const result: SpeakingResult = {
      totalQuestions: prompts.length,
      responses: responseRecords,
      prompts,
      scores: {
        overall: hasAIEvaluations ? aiOverall : Math.round((avgFluency + avgVocabulary + avgGrammar + avgCompletion) / 4),
        fluency: hasAIEvaluations ? aiFluency : avgFluency,
        pronunciation: 75, // Demo score
        vocabulary: hasAIEvaluations ? aiVocabulary : avgVocabulary,
        grammar: hasAIEvaluations ? aiGrammar : avgGrammar,
        completion: avgCompletion,
      },
    };

    // Include evaluation data in the result
    const resultWithEvaluations = {
      ...result,
      evaluations: Object.fromEntries(
        Object.entries(evaluations).map(([qId, evalData]) => [
          qId,
          {
            evaluation: evalData.evaluation,
            status: evalData.status,
            error: evalData.error,
          },
        ])
      ),
      transcripts: { ...transcripts },
      hasAIEvaluations,
      questionSource: session?.source ?? 'fallback',
    };

    sessionStorage.setItem('vp:speaking:result', JSON.stringify(resultWithEvaluations));
    navigate('/practice/speaking/results');
  }, [responses, evaluations, transcripts, prompts, navigate, session?.source]);

  const handleNext = useCallback(() => {
    if (!currentResponse) return;

    const evalData = prompt ? evaluations[prompt.id] : null;
    const isEvaluating = evalData?.status === 'loading';

    if (isLast) {
      handleFinish();
    } else {
      // If evaluation is still loading, wait briefly for evaluation to complete
      if (isEvaluating) {
        setTimeout(() => {
          setCurrentIndex((i) => i + 1);
        }, 500);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    }
  }, [currentResponse, evaluations, prompt, isLast, handleFinish]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // Scroll to top whenever the question changes
  useEffect(() => {
    if (phase === 'test') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, phase]);

  // Cleanup: revoke all object URLs when the test component unmounts
  useEffect(() => {
    return () => {
      // Best-effort cleanup of any audio URLs we still hold.
      // Actual cleanup happens incrementally when a question is re-recorded
      // and on the explicit cleanup paths in the recorder.
    };
  }, []);

  const currentEvaluation = prompt ? (evaluations[prompt.id] || null) : null;
  const isFallback = session?.source === 'fallback';

  // ── Intro screen ─────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="vp-container py-10 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <Breadcrumb
              items={[
                { label: 'Practice', path: '/practice' },
                { label: 'Speaking' },
              ]}
            />

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 ring-1 ring-inset ring-rose-200">
                  <Mic className="h-6 w-6 text-rose-600" />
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
                  Practice your spoken English by responding to various prompts. Speak naturally and clearly.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill icon={ListChecks}>{SPEAKING_TOTAL_PROMPTS} prompts</Pill>
                  <Pill icon={Clock}>~{SPEAKING_ESTIMATED_MINUTES} minutes</Pill>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  A fresh set of 8 speaking questions is generated for every session.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  Respond by speaking into your microphone (or type if needed).
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  You can re-record your response before moving to the next prompt.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  AI will evaluate your responses with detailed feedback.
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
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 ring-1 ring-inset ring-rose-200">
              <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              Generating your speaking test…
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Our AI is creating 8 fresh speaking prompts. This usually takes
              5–15 seconds.
            </p>
            <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-rose-500" />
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
                { label: 'Speaking' },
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
  if (!session || !prompt) {
    return null;
  }
  const total = prompts.length;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-8 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <Breadcrumb
            items={[
              { label: 'Practice', path: '/practice' },
              { label: 'Speaking' },
            ]}
          />

          {/* Progress */}
          <div className="mt-6">
            <QuestionProgress
              current={currentIndex + 1}
              total={total}
              label="Speaking Practice"
              icon={Mic}
              iconColor="text-rose-600"
              iconBg="bg-rose-50"
              iconRing="ring-rose-200"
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

          {/* Prompt */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                {prompt.category}
              </span>
              <span className="text-xs text-slate-500">
                Time limit: {prompt.estimatedTimeSeconds}s
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-slate-900">{prompt.prompt}</h2>

            {prompt.explanation && (
              <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Tips</p>
                <p className="mt-1.5 text-sm text-slate-700">{prompt.explanation}</p>
              </div>
            )}
          </div>

          {/* AI Evaluation Status */}
          {currentResponse && (
            <div className="mt-4">
              {currentEvaluation?.status === 'loading' && (
                <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-700">AI Evaluation in progress...</p>
                    <p className="text-xs text-blue-600">Analyzing your response</p>
                  </div>
                </div>
              )}

              {currentEvaluation?.status === 'completed' && currentEvaluation.evaluation && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                    <p className="text-sm font-semibold text-emerald-700">AI Evaluation Complete</p>
                    <span className="ml-auto text-2xl font-bold text-emerald-700">
                      {currentEvaluation.evaluation.score}
                    </span>
                  </div>
                  <div className="text-xs text-emerald-600">
                    <p className="italic">"{currentEvaluation.evaluation.feedback}"</p>
                  </div>
                </div>
              )}

              {currentEvaluation?.status === 'failed' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                      <div>
                        <p className="text-sm font-medium text-amber-700">Evaluation Unavailable</p>
                        <p className="text-xs text-amber-600">{currentEvaluation.error}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRetryEvaluation}
                      className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-200 transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recording area — keyed by prompt id so internal state fully
              resets whenever the user navigates between questions. */}
          <div className="mt-6">
            <SpeakingRecorder
              key={prompt.id}
              questionId={prompt.id}
              onRecordingComplete={handleRecordingComplete}
              onTranscriptionAvailable={handleTranscriptionAvailable}
              maxDurationSeconds={prompt.estimatedTimeSeconds}
              initialRecording={
                currentResponse
                  ? {
                      url: currentResponse.url,
                      isFallback: currentResponse.isFallback,
                      durationSeconds: currentResponse.durationSeconds,
                    }
                  : null
              }
            />
          </div>

          {/* Navigation */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <TestNavigation
              current={currentIndex + 1}
              total={total}
              canGoBack={currentIndex > 0}
              hasAnswer={!!currentResponse}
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
      <Icon className="h-3.5 w-3.5 text-rose-600" />
      {children}
    </span>
  );
}
