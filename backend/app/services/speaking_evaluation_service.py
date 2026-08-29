"""
Speaking evaluation service.

Builds a strict prompt, calls the OpenRouter-backed ai_service, and validates
the result against the Pydantic schema before returning it to the API layer.
"""

from __future__ import annotations

import os
from typing import Any

from app.schemas.speaking_evaluation import SpeakingEvaluationSchema
from app.services import ai_service


# ---------------------------------------------------------------------------
# Prompt construction
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """\
You are an expert English-language coach evaluating a speaking practice response.

The user has just recorded a spoken response to a speaking prompt. Evaluate the
English communication quality based on the following criteria. Be constructive
and fair — focus on communicative effectiveness, not factual correctness, unless
the question specifically requires a correct factual response.

You MUST output valid JSON only — no prose, no markdown, no code fences.

Output JSON with these exact keys, in this order:
1. "score": overall speaking score (integer 0-100)
2. "relevance": relevance to the question (integer 0-100)
3. "fluency": fluency and natural flow of speech (integer 0-100)
4. "grammar": grammatical accuracy (integer 0-100)
5. "vocabulary": range and appropriateness of vocabulary (integer 0-100)
6. "organization": organization / structure of ideas (integer 0-100)
7. "strengths": array of 1-3 strengths demonstrated in the response
8. "improvements": array of 1-3 areas for improvement
9. "feedback": a short 1-2 sentence feedback summary

Be specific and grounded in the actual transcript — reference specific things
the user said when relevant. Do not invent facts. The scores should reflect
English communication quality.
"""

_USER_PROMPT_TEMPLATE = """\
Speaking prompt:
"{question}"

User transcript:
"{transcript}"

Evaluate the user's response based on the criteria above. Output valid JSON only.
"""


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


async def evaluate_speaking(question: str, transcript: str) -> dict[str, Any]:
    """
    Evaluate a speaking response via OpenRouter.

    Parameters
    ----------
    question : str
        The original speaking prompt/question.
    transcript : str
        The user's transcribed response.

    Returns
    -------
    dict
        Validated evaluation dict conforming to SpeakingEvaluationSchema.

    Raises
    ------
    ai_service.ConfigurationError
        If OPENROUTER_API_KEY is not set.
    ai_service.AIError
        On any AI call / network / JSON failure.
    ValueError
        If the model output cannot be validated against the schema.
    """
    user_prompt = _USER_PROMPT_TEMPLATE.format(
        question=question,
        transcript=transcript,
    )

    raw = await ai_service.generate(
        system_prompt=_SYSTEM_PROMPT,
        user_prompt=user_prompt,
        json_mode=True,
    )

    # The model should return a JSON object directly.
    if not isinstance(raw, dict):
        raise ValueError("AI response was not a JSON object.")

    # Some free models wrap output in a top-level key.
    for wrapper in ("response", "data", "result", "output", "set"):
        inner = raw.get(wrapper)
        if isinstance(inner, dict):
            raw = inner
            break

    # Strict validation — raises ValueError on any structural problem.
    validated = SpeakingEvaluationSchema.model_validate(raw)

    return validated.model_dump()