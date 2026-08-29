/**
 * Types for the Reading Practice module.
 */

/** A single multiple-choice reading question. */
export interface ReadingQuestion {
  id: string;
  /**
   * The reading passage text associated with this question.
   * Multiple questions can share the same passage id or identical passage text.
   */
  passage: string;
  /** The question text. */
  question: string;
  /** Array of 4 answer options (A–D). */
  options: [string, string, string, string];
  /** Index of the correct option: 0=A, 1=B, 2=C, 3=D. */
  correctAnswer: number;
  /** Explanation shown on the results page. */
  explanation: string;
  /** Optional type label for display. */
  type?: string;
}

/** A single recorded answer during the test. */
export interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
}

/** State of an in-progress reading test. */
export interface ReadingTestState {
  currentIndex: number;
  answers: Record<string, number | null>;
  startedAt: number;
  finishedAt: number | null;
}

/** Result summary shown after test completion. */
export interface ReadingResult {
  totalQuestions: number;
  correctCount: number;
  score: number; // 0–100
  answers: AnswerRecord[];
  questions: ReadingQuestion[];
  /** Origin of the questions — "ai" or "fallback". */
  questionSource?: 'ai' | 'fallback';
}
