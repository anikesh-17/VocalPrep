/**
 * Types for the Mock Test module.
 * Combines Reading, Listening, Speaking, and Sentence Building.
 */

import type { ReadingQuestion } from './reading';
import type { ListeningQuestion } from './listening';
import type { SpeakingPrompt } from './speaking';
import type { SentenceBuildingQuestion } from './sentenceBuilding';

/** The four sections in the mock test, in order. */
export type MockTestSection = 'reading' | 'listening' | 'speaking' | 'sentence-building';

export const MOCK_TEST_SECTION_ORDER: MockTestSection[] = [
  'reading',
  'listening',
  'speaking',
  'sentence-building',
];

export const MOCK_TEST_SECTION_LABELS: Record<MockTestSection, string> = {
  'reading': 'Reading',
  'listening': 'Listening',
  'speaking': 'Speaking',
  'sentence-building': 'Sentence Building',
};

/** Number of questions per section. */
export const MOCK_TEST_SECTION_COUNTS: Record<MockTestSection, number> = {
  'reading': 10,
  'listening': 10,
  'speaking': 8,
  'sentence-building': 10,
};

/** Total questions in the mock test. */
export const MOCK_TEST_TOTAL_QUESTIONS =
  MOCK_TEST_SECTION_COUNTS.reading +
  MOCK_TEST_SECTION_COUNTS.listening +
  MOCK_TEST_SECTION_COUNTS.speaking +
  MOCK_TEST_SECTION_COUNTS['sentence-building']; // 38

/** Total estimated time in minutes. */
export const MOCK_TEST_ESTIMATED_MINUTES = 40;

/** Total time limit in seconds (40 minutes). */
export const MOCK_TEST_TIME_LIMIT_SECONDS = MOCK_TEST_ESTIMATED_MINUTES * 60; // 2400s

/** Unified question type that wraps all four skill question types. */
export type MockTestQuestion =
  | { type: 'reading'; data: ReadingQuestion; sectionIndex: number; globalIndex: number }
  | { type: 'listening'; data: ListeningQuestion; sectionIndex: number; globalIndex: number }
  | { type: 'speaking'; data: SpeakingPrompt; sectionIndex: number; globalIndex: number }
  | { type: 'sentence-building'; data: SentenceBuildingQuestion; sectionIndex: number; globalIndex: number };

/** Answers recorded for each skill section. */
export interface MockTestReadingAnswers {
  [questionId: string]: number | null;
}

export interface MockTestListeningAnswers {
  [questionId: string]: number | null;
}

export interface MockTestSpeakingResponse {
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

export interface MockTestSpeakingAnswers {
  [questionId: string]: MockTestSpeakingResponse | null;
}

export interface MockTestSentenceBuildingAnswer {
  constructedSentenceWords: string[];
  constructedSentenceText: string;
  isCorrect: boolean;
}

export interface MockTestSentenceBuildingAnswers {
  [questionId: string]: MockTestSentenceBuildingAnswer | null;
}

/** All answers for the mock test. */
export interface MockTestAnswers {
  reading: MockTestReadingAnswers;
  listening: MockTestListeningAnswers;
  speaking: MockTestSpeakingAnswers;
  'sentence-building': MockTestSentenceBuildingAnswers;
}

/** Score for a single section. */
export interface MockTestSectionScore {
  section: MockTestSection;
  correct: number;
  total: number;
  score: number; // 0–100
}

/** Scores for the speaking section (with demo pronunciation). */
export interface MockTestSpeakingScores {
  fluency: number;
  pronunciation: number; // Always 75 (demo)
  vocabulary: number;
  grammar: number;
  completion: number;
  overall: number;
}

/** Full mock test result. */
export interface MockTestResult {
  /** ISO date string of when the test was completed. */
  completedAt: string;
  /** Total time used in seconds. */
  timeUsedSeconds: number;
  /** Overall score (0–100). */
  overallScore: number;
  /** Individual section scores. */
  sectionScores: {
    reading: MockTestSectionScore;
    listening: MockTestSectionScore;
    speaking: MockTestSectionScore & { detailedScores: MockTestSpeakingScores };
    'sentence-building': MockTestSectionScore;
  };
  /** All recorded answers (for review). */
  answers: MockTestAnswers;
  /** Origin of the questions — "ai", "fallback", or "mixed". */
  questionSource?: 'ai' | 'fallback' | 'mixed';
}

/** Lightweight summary stored in localStorage for the Progress page. */
export interface MockTestProgressEntry {
  id: string;
  completedAt: string;
  overallScore: number;
  readingScore: number;
  listeningScore: number;
  speakingScore: number;
  sentenceBuildingScore: number;
  timeUsedSeconds: number;
}
