/**
 * Types for the Listening Practice module.
 */

/** A single multiple-choice listening question. */
export interface ListeningQuestion {
  id: string;
  /**
   * Path to the audio file served from `public/`, relative to the public root
   * (e.g. `/audio/listening/l1.mp3`). When this is empty (e.g. for AI-generated
   * questions), the player falls back to reading the `transcript` aloud via
   * the browser's Web Speech API. When the file is missing, the UI
   * transparently falls back to a synthesized placeholder tone so the
   * module can still be tested in development.
   */
  audioSrc: string;
  /** Estimated duration of the clip in seconds (used as the player's max length). */
  durationHintSeconds: number;
  /**
   * Topic / scene description shown alongside the audio (e.g. "Conversation
   * at a coffee shop"). Helps the user know what to listen for.
   */
  scene: string;
  /** Transcript of the audio, shown on the results page and used as TTS input. */
  transcript: string;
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

/** Result summary shown after test completion. */
export interface ListeningResult {
  totalQuestions: number;
  correctCount: number;
  score: number; // 0–100
  answers: AnswerRecord[];
  questions: ListeningQuestion[];
  /** Origin of the questions — "ai" or "fallback". */
  questionSource?: 'ai' | 'fallback';
}
