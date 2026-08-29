import os
from typing import Any

from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel

from app.services import ai_service
from app.services import listening_service
from app.services import mock_test_service
from app.services import reading_service
from app.services import sentence_building_service
from app.services import speaking_evaluation_service
from app.services import speaking_service

router = APIRouter()


class SpeakingEvaluateRequest(BaseModel):
    """Request body for the /api/ai/speaking/evaluate endpoint."""
    question: str
    transcript: str


@router.get("/health")
async def health_check():
    return {
        "status": "ok",
        "message": "VocalPrep backend is running"
    }


@router.get("/ai/health")
async def ai_health() -> dict[str, Any]:
    """
    Check whether the backend is configured with a valid OpenRouter API key.

    This endpoint does NOT call the AI — it only checks that OPENROUTER_API_KEY
    is present in the environment. The key itself is never exposed in the response.
    """
    api_key = os.environ.get("OPENROUTER_API_KEY", "").strip()

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail={
                "configured": False,
                "reason": (
                    "OPENROUTER_API_KEY is not set. "
                    "Add it to backend/.env — see backend/.env.example for reference."
                ),
            },
        )

    return {
        "configured": True,
        "model": "openrouter/free",
        "status": "ready",
    }


@router.post("/ai/test")
async def ai_test() -> dict[str, Any]:
    """
    A minimal test endpoint that sends a single non-question prompt to OpenRouter
    to verify end-to-end connectivity.

    This is intended for development / smoke-testing only and is NOT used by the
    frontend. It does not generate questions.
    """
    try:
        result = await ai_service.generate(
            system_prompt="You are a helpful assistant. Respond with a short JSON object with a single key 'message' and a friendly greeting.",
            user_prompt="Say hello in one short sentence.",
            json_mode=True,
        )
        return {"ok": True, "response": result}
    except ai_service.AIError as exc:
        raise HTTPException(status_code=502, detail={"ok": False, "error": str(exc)})


# ─────────────────────────────────────────────────────────────────────────────
# Reading
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/ai/reading/generate")
async def generate_reading() -> dict[str, Any]:
    """
    Generate a fresh set of 10 AI-authored reading comprehension questions.

    Each call produces a unique passage and set of questions. The response is
    validated against a strict schema on the server before being returned.

    Response shape:
      - set_id: short unique identifier for this generation
      - model: "openrouter/free"
      - generated_at: unix timestamp
      - set: { title, passage_title, passage, questions: [...] }

    On validation failure or AI error, returns 502 with a clear detail message.
    """
    try:
        result = await reading_service.generate_reading_set()
        return result
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        # Raised when the model returns structurally invalid JSON.
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc


# ─────────────────────────────────────────────────────────────────────────────
# Sentence Building
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/ai/sentence-building/generate")
async def generate_sentence_building() -> dict[str, Any]:
    """
    Generate a fresh set of 10 AI-authored sentence building questions.

    Each call produces a unique set of questions. The response is validated
    against a strict schema on the server before being returned.

    Response shape:
      - set_id: short unique identifier for this generation
      - model: "openrouter/free"
      - generated_at: unix timestamp
      - set: { title, questions: [{ id, scrambledWords, correctSentence, type, explanation }, ...] }

    On validation failure or AI error, returns 502 with a clear detail message.
    """
    try:
        result = await sentence_building_service.generate_sentence_building_set()
        return result
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc


# ─────────────────────────────────────────────────────────────────────────────
# Speaking
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/ai/speaking/evaluate")
async def evaluate_speaking(
    request: SpeakingEvaluateRequest = Body(...),
) -> dict[str, Any]:
    """
    Evaluate a single speaking practice response.

    Request body:
      { "question": "...", "transcript": "..." }

    The AI evaluates English communication quality only — it does NOT invent
    facts about the user's response.

    Response shape:
      - evaluation: dict with score, relevance, fluency, grammar, vocabulary,
        organization, strengths, improvements, feedback
      - model: "openrouter/free"

    Errors:
      - 400: missing/empty question or transcript
      - 503: AI is not configured (no OPENROUTER_API_KEY)
      - 502: AI / network / invalid-JSON errors
    """
    question = (request.question or "").strip()
    transcript = (request.transcript or "").strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "invalid_request",
                "message": "The 'question' field is required and must not be empty.",
            },
        )

    if not transcript:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "invalid_request",
                "message": "The 'transcript' field is required and must not be empty.",
            },
        )

    try:
        evaluation = await speaking_evaluation_service.evaluate_speaking(
            question=question,
            transcript=transcript,
        )
        return {
            "evaluation": evaluation,
            "model": "openrouter/free",
        }
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc


@router.post("/ai/speaking/generate")
async def generate_speaking() -> dict[str, Any]:
    """
    Generate a fresh set of 8 AI-authored speaking practice questions.

    Each call produces a unique set of questions. The response is validated
    against a strict schema on the server before being returned.

    Response shape:
      - set_id: short unique identifier for this generation
      - model: "openrouter/free"
      - generated_at: unix timestamp
      - set: { title, questions: [{ id, question, type, timeLimit }, ...] }

    On validation failure or AI error, returns 502 with a clear detail message.
    """
    try:
        result = await speaking_service.generate_speaking_set()
        return result
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc


# ─────────────────────────────────────────────────────────────────────────────
# Listening
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/ai/listening/generate")
async def generate_listening() -> dict[str, Any]:
    """
    Generate a fresh set of 10 AI-authored listening comprehension questions
    plus a playable script.

    The frontend uses the browser's Web Speech API (speechSynthesis) to read
    the generated `script` aloud. No external TTS API is required.

    Response shape:
      - set_id: short unique identifier for this generation
      - model: "openrouter/free"
      - generated_at: unix timestamp
      - set: { title, scene, script, questions: [...] }

    On validation failure or AI error, returns 502 with a clear detail message.
    """
    try:
        result = await listening_service.generate_listening_set()
        return result
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc


# ─────────────────────────────────────────────────────────────────────────────
# Mock Test
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/ai/mock-test/generate")
async def generate_mock_test() -> dict[str, Any]:
    """
    Generate a fresh AI-powered mock test combining all four skills:
    Reading, Listening, Speaking, and Sentence Building.

    All four sections are generated concurrently. Each section is independent
    — if one fails, the others are still returned. Only when ALL four sections
    fail does this endpoint return 502.

    Response shape:
      - set_id: short unique identifier for this combined mock test
      - model: "openrouter/free"
      - generated_at: unix timestamp
      - section_errors: per-section error messages (if any section failed)
      - set: {
          sections: {
            reading: { title, passage_title, passage, questions: [...] },
            listening: { title, scene, script, questions: [...] },
            speaking: { title, questions: [...] },
            "sentence-building": { title, questions: [...] }
          },
          reading_set_id, listening_set_id, speaking_set_id,
          sentence_building_set_id
        }

    On validation failure or AI error, returns 502 with a clear detail message.
    """
    try:
        result = await mock_test_service.generate_mock_test()
        return result
    except ai_service.ConfigurationError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_not_configured",
                "message": str(exc),
            },
        ) from exc
    except ai_service.AIError as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "ai_request_failed",
                "message": str(exc),
            },
        ) from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "error": "invalid_ai_response",
                "message": (
                    f"AI returned an unreadable response format: {exc}. "
                    "Please try again."
                ),
            },
        ) from exc