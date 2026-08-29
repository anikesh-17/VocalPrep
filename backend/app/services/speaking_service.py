"""
Speaking practice generation service.

Builds a strict prompt, calls the OpenRouter-backed ai_service, and validates
the result against the Pydantic schema before returning it to the API layer.
"""

from __future__ import annotations

import time
import uuid
from typing import Any

from app.schemas.speaking import SpeakingGenerateResponse, SpeakingQuestionSchema
from app.services import ai_service


# ---------------------------------------------------------------------------
# Prompt construction
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """\
You are an expert English-language speaking coach creating a set of 8 speaking \
practice prompts for an interview and communication skills preparation platform. \
The target audience is an adult learner preparing for job interviews, \
presentations, and professional English communication.

Strict output rules — follow ALL of them:

1. Output MUST be a single JSON object. No prose, no markdown, no code fences.
2. The JSON object MUST have these top-level keys:
     - "title": a short descriptive title for this practice set (1-8 words), or null
     - "questions": an array of EXACTLY 8 speaking question objects
3. Every question object MUST contain these 4 fields:
     - "id": a unique string identifier (e.g., "q1", "q2", etc.)
     - "question": the full speaking prompt text (10-100 words, clear and specific)
     - "type": the question category (one of: "Personal Experience", "Opinion", \
       "Situation-Based Response", "Compare and Contrast", "Problem Solving", \
       "Future/Planning", "Abstract Discussion", "Description", \
       "Workplace Communication", "Interview-Style")
     - "timeLimit": an integer (60-90 seconds recommended for the response)
4. ALL 8 questions MUST be unique — no duplicate or near-duplicate prompts.
5. Mix at least 5 different question types across the 8 questions.
6. Questions should be appropriate for English speaking/interview practice:
   - Clear and specific (not ambiguous)
   - Require 30-60 seconds of substantive response
   - Not require specialized technical knowledge
   - Allow the speaker to demonstrate language ability
7. Use natural, professional English. Avoid slang or overly casual language.
8. Each question should stand alone and be answerable without context.

Respond with valid JSON only.
"""

_USER_PROMPT_TEMPLATE = """\
Generate a new speaking practice set with exactly 8 varied questions. \
Return strictly the JSON object described in the system prompt. \
Do not reuse any questions from previous sets.
"""


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def generate_speaking_set() -> dict[str, Any]:
    """
    Generate a fresh set of 8 speaking questions via OpenRouter.

    Returns a dict with:
      - "set": the validated SpeakingGenerateResponse
      - "set_id": a short unique id for the generated set
      - "model": the model used
      - "generated_at": unix timestamp

    Raises
    ------
    ai_service.AIError
        On any AI call / network / JSON failure.
    ValueError
        If the model output cannot be validated against the schema.
    """
    raw = await ai_service.generate(
        system_prompt=_SYSTEM_PROMPT,
        user_prompt=_USER_PROMPT_TEMPLATE,
        json_mode=True,
    )

    # The model may return either a top-level dict or wrap the data in a key.
    # Accept either shape; validate strictly afterwards.
    if not isinstance(raw, dict):
        raise ValueError("AI response was not a JSON object.")

    # Some free models wrap output in a top-level "response" or "data" key.
    if "questions" not in raw:
        for wrapper in ("response", "data", "result", "output", "set"):
            inner = raw.get(wrapper)
            if isinstance(inner, dict) and "questions" in inner:
                raw = inner
                break

    # Strict validation — raises ValueError on any structural problem.
    validated = SpeakingGenerateResponse.model_validate(raw)

    # Extra cross-field checks
    if not validated.questions:
        raise ValueError("AI response contained no questions.")

    if len(validated.questions) != 8:
        raise ValueError(
            f"Expected exactly 8 questions, got {len(validated.questions)}."
        )

    # Ensure all IDs are present
    for i, q in enumerate(validated.questions):
        if not q.id:
            raise ValueError(f"Question {i + 1} is missing an ID.")
        if not q.question:
            raise ValueError(f"Question {i + 1} ({q.id}) is missing question text.")
        if not q.type:
            raise ValueError(f"Question {i + 1} ({q.id}) is missing a type.")
        if q.timeLimit < 30 or q.timeLimit > 180:
            raise ValueError(
                f"Question {i + 1} ({q.id}) has invalid timeLimit {q.timeLimit}. "
                "Must be between 30 and 180 seconds."
            )

    set_id = uuid.uuid4().hex[:12]

    # Return as plain dict so FastAPI can serialise it.
    return {
        "set": validated.model_dump(),
        "set_id": set_id,
        "model": "openrouter/free",
        "generated_at": int(time.time()),
    }
