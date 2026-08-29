/**
 * Types for the Speaking Practice module.
 */

/** A single speaking prompt. */
export interface SpeakingPrompt {
  id: string;
  /** The prompt text to respond to. */
  prompt: string;
  /** Category/type of the prompt (e.g., "Personal Experience", "Opinion"). */
  category: string;
  /** Estimated time to respond in seconds. */
  estimatedTimeSeconds: number;
  /** Explanation or tips for answering the prompt. */
  explanation?: string;
}

/** A single recorded response during the test. */
export interface SpeakingResponse {
  questionId: string;
  /** The actual response (audio blob URL or typed text). */
  response: {
    /** URL to the recorded audio blob, or text for fallback. */
    url: string;
    /** Whether this is a typed fallback (true) or audio recording (false). */
    isFallback: boolean;
    /** Duration of the response in seconds (for audio) or estimated for text. */
    durationSeconds: number;
    /** Timestamp when the response was recorded/completed. */
    timestamp: number;
  };
  /** Self-assessment or basic metrics for the response. */
  metrics: {
    /** Word count of the response (if transcribed or typed). */
    wordCount: number;
    /** Estimated fluency score (0-100) based on response characteristics. */
    fluencyScore: number;
    /** Estimated vocabulary score (0-100). */
    vocabularyScore: number;
    /** Estimated grammar score (0-100). */
    grammarScore: number;
    /** Response completion score (0-100) based on length and structure. */
    completionScore: number;
  };
}

/** State of an in-progress speaking test. */
export interface SpeakingTestState {
  currentIndex: number;
  responses: Record<string, SpeakingResponse>;
  startedAt: number;
  finishedAt: number | null;
}

/** Result summary shown after test completion. */
export interface SpeakingResult {
  totalQuestions: number;
  responses: SpeakingResponse[];
  prompts: SpeakingPrompt[];
  /** Overall scores (0-100) */
  scores: {
    overall: number;
    fluency: number;
    pronunciation: number; // Demo score
    vocabulary: number;
    grammar: number;
    completion: number;
  };
}

/** AI evaluation of a single speaking response. */
export interface SpeakingEvaluation {
  score: number;
  relevance: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  organization: number;
  strengths: string[];
  improvements: string[];
  feedback: string;
  model?: string;
}

/** AI evaluation status for a single question. */
export type EvaluationStatus =
  | 'pending'
  | 'loading'
  | 'completed'
  | 'failed'
  | 'unavailable';

/** Per-question evaluation record stored during the test. */
export interface SpeakingEvaluationRecord {
  questionId: string;
  status: EvaluationStatus;
  evaluation: SpeakingEvaluation | null;
  errorMessage: string | null;
}