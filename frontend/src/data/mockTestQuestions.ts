/**
 * Mock Test orchestration module.
 *
 * Reuses the existing per-skill question data as a fallback. Also supports
 * AI-generated question sets (provided by the backend mock test service).
 *
 * Builds a flat, sectioned question list and provides scoring helpers
 * for the final result.
 */

import { READING_QUESTIONS } from './readingQuestions';
import { LISTENING_QUESTIONS } from './listeningQuestions';
import { SPEAKING_PROMPTS } from './speakingQuestions';
import { SENTENCE_BUILDING_QUESTIONS } from './sentenceBuildingQuestions';
import {
  MOCK_TEST_SECTION_ORDER,
  MOCK_TEST_SECTION_COUNTS,
  type MockTestQuestion,
  type MockTestSection,
  type MockTestAnswers,
  type MockTestResult,
  type MockTestSectionScore,
  type MockTestProgressEntry,
  type MockTestSpeakingScores,
} from '../types/mockTest';
import type { ReadingQuestion } from '../types/reading';
import type { ListeningQuestion } from '../types/listening';
import type { SpeakingPrompt } from '../types/speaking';
import type { SentenceBuildingQuestion, SentenceWord } from '../types/sentenceBuilding';

// ---------------------------------------------------------------------------
// AI-set shape
// ---------------------------------------------------------------------------

/** A bundle of AI-generated questions for a single mock test attempt. */
export interface AIMockTestSets {
  reading: ReadingQuestion[] | null;
  listening: ListeningQuestion[] | null;
  speaking: SpeakingPrompt[] | null;
  'sentence-building': SentenceBuildingQuestion[] | null;
}

// ---------------------------------------------------------------------------
// Question list builders
// ---------------------------------------------------------------------------

/**
 * Build the flat list of all 38 questions in the canonical order:
 * Reading → Listening → Speaking → Sentence Building.
 *
 * Each entry carries a `globalIndex` (0-based) and a `sectionIndex`
 * (0-based within its section) so the UI can show "Question X of 38"
 * and switch sections when a section boundary is crossed.
 */
export function buildMockTestQuestions(): MockTestQuestion[] {
  return buildMockTestQuestionsFromSets({
    reading: READING_QUESTIONS,
    listening: LISTENING_QUESTIONS,
    speaking: SPEAKING_PROMPTS,
    'sentence-building': SENTENCE_BUILDING_QUESTIONS,
  });
}

/**
 * Build a flat question list from a mix of AI-generated and/or hardcoded
 * question sets. If an AI set is missing for a section, the hardcoded
 * fallback is used for that section. The flat order is preserved.
 */
export function buildMockTestQuestionsFromSets(
  sets: AIMockTestSets,
): MockTestQuestion[] {
  const result: MockTestQuestion[] = [];

  for (const section of MOCK_TEST_SECTION_ORDER) {
    if (section === 'reading') {
      const list = sets.reading ?? READING_QUESTIONS;
      list.forEach((q, i) => {
        result.push({ type: 'reading', data: q, sectionIndex: i, globalIndex: result.length });
      });
    } else if (section === 'listening') {
      const list = sets.listening ?? LISTENING_QUESTIONS;
      list.forEach((q, i) => {
        result.push({ type: 'listening', data: q, sectionIndex: i, globalIndex: result.length });
      });
    } else if (section === 'speaking') {
      const list = sets.speaking ?? SPEAKING_PROMPTS;
      list.forEach((q, i) => {
        result.push({ type: 'speaking', data: q, sectionIndex: i, globalIndex: result.length });
      });
    } else if (section === 'sentence-building') {
      const list = sets['sentence-building'] ?? SENTENCE_BUILDING_QUESTIONS;
      list.forEach((q, i) => {
        result.push({ type: 'sentence-building', data: q, sectionIndex: i, globalIndex: result.length });
      });
    }
  }

  return result;
}

/**
 * Get the section-aware question list (just the section's questions, in
 * order). Used for section-specific scoring/review.
 */
export function getSectionQuestions(
  section: MockTestSection,
  sets?: AIMockTestSets,
): Array<ReadingQuestion | ListeningQuestion | SpeakingPrompt | SentenceBuildingQuestion> {
  if (sets) {
    if (section === 'reading' && sets.reading) return sets.reading;
    if (section === 'listening' && sets.listening) return sets.listening;
    if (section === 'speaking' && sets.speaking) return sets.speaking;
    if (section === 'sentence-building' && sets['sentence-building'])
      return sets['sentence-building'];
  }
  if (section === 'reading') return READING_QUESTIONS;
  if (section === 'listening') return LISTENING_QUESTIONS;
  if (section === 'speaking') return SPEAKING_PROMPTS;
  return SENTENCE_BUILDING_QUESTIONS;
}

// ---------------------------------------------------------------------------
// Section helpers (unchanged behavior, but use active sets)
// ---------------------------------------------------------------------------

/** Get the section name for a given global question index. */
export function getSectionForGlobalIndex(globalIndex: number): MockTestSection {
  let cursor = 0;
  for (const section of MOCK_TEST_SECTION_ORDER) {
    const count = MOCK_TEST_SECTION_COUNTS[section];
    if (globalIndex < cursor + count) return section;
    cursor += count;
  }
  return MOCK_TEST_SECTION_ORDER[MOCK_TEST_SECTION_ORDER.length - 1];
}

/** Get the global index of the first question in a section. */
export function getSectionStartIndex(section: MockTestSection): number {
  let cursor = 0;
  for (const s of MOCK_TEST_SECTION_ORDER) {
    if (s === section) return cursor;
    cursor += MOCK_TEST_SECTION_COUNTS[s];
  }
  return 0;
}

/** Build empty answers state. */
export function buildEmptyAnswers(): MockTestAnswers {
  return {
    reading: {},
    listening: {},
    speaking: {},
    'sentence-building': {},
  };
}

// ---------------------------------------------------------------------------
// Score computation (now accepts optional AI sets)
// ---------------------------------------------------------------------------

/** Compute a single section's score (correct / total × 100, rounded). */
function computeSectionScore(correct: number, total: number): MockTestSectionScore {
  return {
    section: 'reading', // placeholder, callers should override
    correct,
    total,
    score: total === 0 ? 0 : Math.round((correct / total) * 100),
  };
}

/**
 * Normalize a sentence for comparison: trim, lowercase, collapse whitespace,
 * strip trailing punctuation. Matches the standalone Sentence Building module.
 */
export function normalizeSentence(sentence: string): string {
  return sentence
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '');
}

/**
 * Convert raw answers + timeUsed into a complete MockTestResult.
 *
 * Pass `sets` to score against AI-generated questions. If omitted (or a
 * section's AI set is missing), the hardcoded fallback is used.
 */
export function buildMockTestResult(
  answers: MockTestAnswers,
  timeUsedSeconds: number,
  sets?: AIMockTestSets,
): MockTestResult {
  const readingList = (sets?.reading ?? READING_QUESTIONS) as ReadingQuestion[];
  const listeningList = (sets?.listening ?? LISTENING_QUESTIONS) as ListeningQuestion[];
  const speakingList = (sets?.speaking ?? SPEAKING_PROMPTS) as SpeakingPrompt[];
  const sbList = (sets?.['sentence-building'] ?? SENTENCE_BUILDING_QUESTIONS) as SentenceBuildingQuestion[];

  // ── Reading ──────────────────────────────────────────────
  let readingCorrect = 0;
  readingList.forEach((q) => {
    const sel = answers.reading[q.id];
    if (sel !== undefined && sel !== null && sel === q.correctAnswer) {
      readingCorrect++;
    }
  });
  const readingScore: MockTestSectionScore = {
    ...computeSectionScore(readingCorrect, readingList.length),
    section: 'reading',
  };

  // ── Listening ────────────────────────────────────────────
  let listeningCorrect = 0;
  listeningList.forEach((q) => {
    const sel = answers.listening[q.id];
    if (sel !== undefined && sel !== null && sel === q.correctAnswer) {
      listeningCorrect++;
    }
  });
  const listeningScore: MockTestSectionScore = {
    ...computeSectionScore(listeningCorrect, listeningList.length),
    section: 'listening',
  };

  // ── Speaking ─────────────────────────────────────────────
  const speakingResponses = speakingList
    .map((q) => answers.speaking[q.id])
    .filter((r): r is NonNullable<typeof r> => r !== null && r !== undefined);

  const validSpeaking = speakingResponses.filter((r) => r.durationSeconds > 0);

  const avgFluency = validSpeaking.length > 0
    ? Math.round(validSpeaking.reduce((s, r) => s + r.fluencyScore, 0) / validSpeaking.length)
    : 0;
  const avgVocabulary = validSpeaking.length > 0
    ? Math.round(validSpeaking.reduce((s, r) => s + r.vocabularyScore, 0) / validSpeaking.length)
    : 0;
  const avgGrammar = validSpeaking.length > 0
    ? Math.round(validSpeaking.reduce((s, r) => s + r.grammarScore, 0) / validSpeaking.length)
    : 0;
  const avgCompletion = validSpeaking.length > 0
    ? Math.round(validSpeaking.reduce((s, r) => s + r.completionScore, 0) / validSpeaking.length)
    : 0;
  const speakingOverall = Math.round((avgFluency + avgVocabulary + avgGrammar + avgCompletion) / 4);

  const detailedSpeakingScores: MockTestSpeakingScores = {
    fluency: avgFluency,
    pronunciation: 75,
    vocabulary: avgVocabulary,
    grammar: avgGrammar,
    completion: avgCompletion,
    overall: speakingOverall,
  };

  const speakingScore: MockTestSectionScore & { detailedScores: MockTestSpeakingScores } = {
    section: 'speaking',
    correct: validSpeaking.length,
    total: speakingList.length,
    score: speakingOverall,
    detailedScores: detailedSpeakingScores,
  };

  // ── Sentence Building ───────────────────────────────────
  let sbCorrect = 0;
  let sbAnswered = 0;
  sbList.forEach((q) => {
    const answer = answers['sentence-building'][q.id];
    if (answer && answer.constructedSentenceText.trim().length > 0) {
      sbAnswered++;
      if (answer.isCorrect) sbCorrect++;
    }
  });
  const sentenceBuildingScore: MockTestSectionScore = {
    ...computeSectionScore(sbCorrect, sbList.length),
    section: 'sentence-building',
  };

  // ── Overall ──────────────────────────────────────────────
  const overallScore = Math.round(
    (readingScore.score +
      listeningScore.score +
      speakingScore.score +
      sentenceBuildingScore.score) /
      4
  );

  return {
    completedAt: new Date().toISOString(),
    timeUsedSeconds,
    overallScore,
    sectionScores: {
      reading: readingScore,
      listening: listeningScore,
      speaking: speakingScore,
      'sentence-building': sentenceBuildingScore,
    },
    answers,
  };
}

// ---------------------------------------------------------------------------
// Helpers to convert AI-shaped data into the existing question types
// ---------------------------------------------------------------------------

/**
 * Convert AI-generated reading questions (flat `passage` + `question`) to
 * the `ReadingQuestion` shape used by the rest of the app.
 */
export function toReadingQuestions(
  questions: Array<{
    passage: string;
    question: string;
    options: [string, string, string, string];
    correctAnswer: number;
    explanation: string;
    type: string | null;
  }>,
): ReadingQuestion[] {
  return questions.map((q, i) => ({
    id: `r-ai-${i}-${q.question.slice(0, 16).replace(/\s+/g, '_')}`,
    passage: q.passage,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    type: q.type ?? undefined,
  }));
}

/**
 * Convert AI-generated listening questions (no `passage` field) to the
 * `ListeningQuestion` shape used by the rest of the app. AI listening sets
 * do not have audio files; the player falls back to TTS using `transcript`.
 */
export function toListeningQuestions(
  scene: string,
  script: string,
  questions: Array<{
    question: string;
    options: [string, string, string, string];
    correctAnswer: number;
    explanation: string;
    type: string | null;
  }>,
): ListeningQuestion[] {
  return questions.map((q, i) => ({
    id: `l-ai-${i}-${q.question.slice(0, 16).replace(/\s+/g, '_')}`,
    audioSrc: '',
    durationHintSeconds: 60,
    scene,
    transcript: script,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    type: q.type ?? undefined,
  }));
}

/**
 * Convert AI-generated speaking questions to `SpeakingPrompt` shape.
 * The standalone speaking module uses `estimatedTimeSeconds`; the AI gives
 * `timeLimit`. The mock test recorder already uses `estimatedTimeSeconds`
 * — map the field.
 */
export function toSpeakingPrompts(
  questions: Array<{
    id: string;
    question: string;
    type: string;
    timeLimit: number;
  }>,
): SpeakingPrompt[] {
  return questions.map((q) => ({
    id: q.id,
    prompt: q.question,
    category: q.type,
    estimatedTimeSeconds: q.timeLimit,
    explanation: undefined,
  }));
}

/**
 * Convert AI-generated sentence building questions to the
 * `SentenceBuildingQuestion` shape. AI gives `scrambledWords` as raw string
 * arrays; the existing type expects `SentenceWord[]` with unique IDs.
 */
export function toSentenceBuildingQuestions(
  questions: Array<{
    id: string;
    scrambledWords: string[];
    correctSentence: string;
    type: string;
    explanation: string;
  }>,
): SentenceBuildingQuestion[] {
  return questions.map((q) => {
    const scrambledWords: SentenceWord[] = q.scrambledWords.map(
      (text, idx) => ({ id: `${q.id}-w${idx}`, text }),
    );
    return {
      id: q.id,
      scrambledWords,
      correctSentence: q.correctSentence,
      explanation: q.explanation,
    };
  });
}

// ---------------------------------------------------------------------------
// History persistence
// ---------------------------------------------------------------------------

/** Persist a mock-test result to localStorage for the future Progress page. */
export function saveMockTestToProgress(result: MockTestResult): void {
  try {
    const raw = localStorage.getItem('vp:mock-test:history');
    const history: MockTestProgressEntry[] = raw ? JSON.parse(raw) : [];
    const entry: MockTestProgressEntry = {
      id: `mt-${result.completedAt}`,
      completedAt: result.completedAt,
      overallScore: result.overallScore,
      readingScore: result.sectionScores.reading.score,
      listeningScore: result.sectionScores.listening.score,
      speakingScore: result.sectionScores.speaking.score,
      sentenceBuildingScore: result.sectionScores['sentence-building'].score,
      timeUsedSeconds: result.timeUsedSeconds,
    };
    history.unshift(entry);
    if (history.length > 50) history.length = 50;
    localStorage.setItem('vp:mock-test:history', JSON.stringify(history));
  } catch {
    // localStorage may be disabled — fail silently
  }
}

/** Read all stored mock-test results (most recent first). */
export function loadMockTestHistory(): MockTestProgressEntry[] {
  try {
    const raw = localStorage.getItem('vp:mock-test:history');
    if (!raw) return [];
    return JSON.parse(raw) as MockTestProgressEntry[];
  } catch {
    return [];
  }
}
