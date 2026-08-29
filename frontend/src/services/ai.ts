/**
 * Frontend client for the VocalPrep backend AI endpoints.
 *
 * The frontend never talks to OpenRouter directly — it only ever talks to
 * the VocalPrep backend, which holds the API key. The backend is responsible
 * for forwarding the request to OpenRouter and validating the response.
 */

import type { ReadingQuestion } from '../types/reading';

/** Default backend origin during local development. */
const DEFAULT_BACKEND_ORIGIN = 'http://localhost:8000';

/** Frontend type for an AI speaking evaluation result. */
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

/** Frontend type for the speaking evaluate API response. */
export interface SpeakingEvaluationResponse {
  evaluation: SpeakingEvaluation;
  model: string;
}

/**
 * Errors thrown by the frontend AI client.
 */
export class AIRequestError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'AIRequestError';
    this.code = code;
    this.status = status;
  }
}

export class AIEvaluationError extends AIRequestError {
  constructor(message: string, status: number) {
    super(message, 'ai_evaluation_failed', status);
  }
}

function getBackendOrigin(): string {
  // Allow override via Vite env at build time.
  // Vite exposes import.meta.env.VITE_* variables.
  const fromEnv = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env?.VITE_BACKEND_ORIGIN;
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_BACKEND_ORIGIN;
}

// ─────────────────────────────────────────────────────────────────────────────
// Types — mirror the backend Pydantic schema
// ─────────────────────────────────────────────────────────────────────────────

export interface AIGeneratedReadingSet {
  set_id: string;
  model: string;
  generated_at: number;
  set: {
    title: string | null;
    passage_title: string | null;
    passage: string;
    questions: ReadingQuestion[];
  };
}

export interface AIGeneratedListeningSet {
  set_id: string;
  model: string;
  generated_at: number;
  set: {
    title: string | null;
    scene: string;
    script: string;
    questions: {
      question: string;
      options: [string, string, string, string];
      correctAnswer: number;
      explanation: string;
      type: string | null;
    }[];
  };
}

/** Frontend type for an AI-generated speaking practice question. */
export interface AISpeakingQuestion {
  id: string;
  question: string;
  type: string;
  timeLimit: number;
}

/** Frontend type for the speaking generate API response. */
export interface AIGeneratedSpeakingSet {
  set_id: string;
  model: string;
  generated_at: number;
  set: {
    title: string | null;
    questions: AISpeakingQuestion[];
  };
}

/** Frontend type for an AI-generated sentence building question. */
export interface AISentenceBuildingQuestion {
  id: string;
  /** The scrambled words (as strings, frontend will assign unique IDs). */
  scrambledWords: string[];
  /** The correct complete sentence. */
  correctSentence: string;
  /** Question category / type. */
  type: string;
  /** Brief explanation of the grammar rule. */
  explanation: string;
}

/** Frontend type for the sentence building generate API response. */
export interface AIGeneratedSentenceBuildingSet {
  set_id: string;
  model: string;
  generated_at: number;
  set: {
    title: string | null;
    questions: AISentenceBuildingQuestion[];
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Evaluate a single speaking response via the VocalPrep backend.
 *
 * Sends the question and the user's transcript to:
 *   POST /api/ai/speaking/evaluate
 *
 * The frontend never sends the API key or the audio blob to the backend.
 */
export async function evaluateSpeaking(
  question: string,
  transcript: string,
): Promise<SpeakingEvaluationResponse> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/speaking/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, transcript }),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as SpeakingEvaluationResponse;
}

export async function generateListeningSet(): Promise<AIGeneratedListeningSet> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/listening/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as AIGeneratedListeningSet;
}

export async function generateReadingSet(): Promise<AIGeneratedReadingSet> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/reading/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as AIGeneratedReadingSet;
}

/**
 * Generate a fresh set of 8 speaking practice questions.
 *
 * Calls:
 *   POST /api/ai/speaking/generate
 *
 * Each call returns a unique set of questions generated by the AI.
 */
export async function generateSpeakingSet(): Promise<AIGeneratedSpeakingSet> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/speaking/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as AIGeneratedSpeakingSet;
}

/**
 * Generate a fresh set of 10 sentence building practice questions.
 *
 * Calls:
 *   POST /api/ai/sentence-building/generate
 *
 * Each call returns a unique set of questions generated by the AI.
 */
export async function generateSentenceBuildingSet(): Promise<AIGeneratedSentenceBuildingSet> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/sentence-building/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as AIGeneratedSentenceBuildingSet;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mock Test
// ─────────────────────────────────────────────────────────────────────────────

/** AI-generated reading question (subset used by mock test). */
export interface AIMockTestReadingQuestion {
  passage: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
  type: string | null;
}

/** AI-generated listening question (subset used by mock test). */
export interface AIMockTestListeningQuestion {
  question: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
  type: string | null;
}

/** AI-generated speaking question for mock test. */
export interface AIMockTestSpeakingQuestion {
  id: string;
  question: string;
  type: string;
  timeLimit: number;
}

/** AI-generated sentence building question for mock test. */
export interface AIMockTestSentenceBuildingQuestion {
  id: string;
  scrambledWords: string[];
  correctSentence: string;
  type: string;
  explanation: string;
}

export interface AIGeneratedMockTestSet {
  set_id: string;
  model: string;
  generated_at: number;
  /** Per-section error messages, keyed by section name. */
  section_errors: Record<string, string>;
  set: {
    model: string;
    reading: {
      title: string | null;
      passage_title: string | null;
      passage: string;
      questions: AIMockTestReadingQuestion[];
    } | null;
    listening: {
      title: string | null;
      scene: string;
      script: string;
      questions: AIMockTestListeningQuestion[];
    } | null;
    speaking: {
      title: string | null;
      questions: AIMockTestSpeakingQuestion[];
    } | null;
    "sentence-building": {
      title: string | null;
      questions: AIMockTestSentenceBuildingQuestion[];
    } | null;
    reading_set_id: string | null;
    listening_set_id: string | null;
    speaking_set_id: string | null;
    sentence_building_set_id: string | null;
  };
}

/**
 * Generate a fresh AI-powered mock test combining all four skills.
 *
 * Calls:
 *   POST /api/ai/mock-test/generate
 *
 * The four sections are generated concurrently. If one section fails, the
 * other sections are still returned; section_errors describes what failed.
 * The frontend can then fall back to hardcoded questions for the missing
 * sections.
 */
export async function generateMockTestSet(): Promise<AIGeneratedMockTestSet> {
  const origin = getBackendOrigin();
  let response: Response;
  try {
    response = await fetch(`${origin}/api/ai/mock-test/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch (networkErr) {
    throw new AIRequestError(
      'Could not reach the VocalPrep backend. Make sure it is running on ' +
        `${origin}. (${(networkErr as Error).message})`,
      'network_error',
      0,
    );
  }

  if (!response.ok) {
    let code = 'unknown';
    let message = `Request failed with status ${response.status}.`;
    try {
      const body = await response.json();
      if (body && typeof body === 'object') {
        const detail = (body as { detail?: unknown }).detail;
        if (detail && typeof detail === 'object') {
          const d = detail as { error?: string; message?: string };
          if (d.error) code = d.error;
          if (d.message) message = d.message;
        } else if (typeof detail === 'string') {
          message = detail;
        }
      }
    } catch {
      // Body wasn't JSON — keep default message.
    }
    throw new AIRequestError(message, code, response.status);
  }

  return (await response.json()) as AIGeneratedMockTestSet;
}