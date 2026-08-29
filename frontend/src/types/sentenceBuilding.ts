/**
 * Types for the Sentence Building Practice module.
 */

/** Represents a single word token in the sentence builder.
 * Each word has a unique ID to handle duplicate words correctly. */
export interface SentenceWord {
  /** Unique identifier for this word token (not just the text). */
  id: string;
  /** The word text. */
  text: string;
}

/** A single sentence building question. */
export interface SentenceBuildingQuestion {
  id: string;
  /** Array of scrambled words to arrange. */
  scrambledWords: SentenceWord[];
  /** The correct sentence the user must build. */
  correctSentence: string;
  /** Explanation shown on the results page. */
  explanation: string;
}

/** A single recorded answer during the test. */
export interface SentenceBuildingAnswer {
  questionId: string;
  /** Array of word IDs in the user's constructed sentence. */
  constructedSentenceWords: string[];
  /** The constructed sentence text (for display and comparison). */
  constructedSentenceText: string;
  /** Whether the constructed sentence matches the correct one. */
  isCorrect: boolean;
}

/** State of an in-progress sentence building test. */
export interface SentenceBuildingTestState {
  currentIndex: number;
  answers: Record<string, string[]>;
  startedAt: number;
  finishedAt: number | null;
}

/** Result summary shown after test completion. */
export interface SentenceBuildingResult {
  totalQuestions: number;
  correctCount: number;
  score: number; // 0–100
  answers: SentenceBuildingAnswer[];
  questions: SentenceBuildingQuestion[];
  /** Origin of the questions — "ai" or "fallback". */
  questionSource?: 'ai' | 'fallback';
}