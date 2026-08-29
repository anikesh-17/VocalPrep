"""
Reading practice generation service.

Builds a strict prompt, calls the OpenRouter-backed ai_service, and validates
the result against the Pydantic schema before returning it to the API layer.
"""

from __future__ import annotations

import time
import uuid
from typing import Any

from app.schemas.reading import ReadingGenerateResponse, ReadingQuestionSchema
from app.services import ai_service


# ---------------------------------------------------------------------------
# Prompt construction
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """\
You are an expert English-language test author creating one Reading \
comprehension passage with 10 multiple-choice questions for an interview \
and aptitude preparation platform. The target audience is an adult learner \
preparing for professional English assessments.

Strict output rules — follow ALL of them:

1. Output MUST be a single JSON object. No prose, no markdown, no code fences.
2. The JSON object MUST have these top-level keys, in this order:
     - "title": a short, descriptive title for the passage (1–6 words)
     - "passage_title": a brief, specific section label for the passage
     - "passage": one well-written English passage of 250–400 words
     - "questions": an array of EXACTLY 10 question objects
3. Every question object MUST contain:
     - "passage": the SAME passage text as the top-level "passage" field
     - "question": a complete, well-formed question
     - "options": an array of EXACTLY 4 distinct, plausible answer strings
     - "correctAnswer": an integer 0–3 indicating the correct option
     - "explanation": a 1–3 sentence explanation justifying the answer
     - "type": one of: "Main idea", "Specific information", "Inference",
        "Vocabulary in context", "Author's purpose"
4. ALL 10 questions MUST be answerable from the passage.
5. Exactly one option per question must be correct.
6. The 4 options must be plausible distractors; avoid "all of the above"
   or "none of the above" type options.
7. No duplicate or near-duplicate questions.
8. Mix question types across the 10 questions (do not produce 10 of the same
   type). Aim to use at least 4 different "type" values.
9. The passage should be appropriate for an adult professional audience
   (workplace, science, society, technology, culture, history, etc.).
10. Use clear, well-edited English. Do not include any non-English text.

Respond with valid JSON only.
"""


_USER_PROMPT_TEMPLATE = """\
Generate a new Reading comprehension set. \
Use a fresh passage and questions (do not reuse any previous set). \
Topic hint: "{topic}". \
Return strictly the JSON object described in the system prompt.
"""


_TOPICS = [
    "the changing nature of work in the 21st century",
    "the science and benefits of sleep",
    "sustainable cities and urban design",
    "the history and cultural impact of coffee",
    "advances in renewable energy",
    "the role of community gardens in modern cities",
    "the influence of ocean ecosystems on climate",
    "the evolution of remote collaboration tools",
    "how memory works and why it sometimes fails",
    "the cultural significance of public libraries",
]


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def generate_reading_set() -> dict[str, Any]:
    """
    Generate a fresh set of 10 reading questions via OpenRouter.

    Returns a dict with:
      - "set": the validated ReadingGenerateResponse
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
    # Pick a topic using a low-entropy randomness source so duplicates are rare.
    topic = _TOPICS[int(time.time()) % len(_TOPICS)]
    user_prompt = _USER_PROMPT_TEMPLATE.format(topic=topic)

    raw = await ai_service.generate(
        system_prompt=_SYSTEM_PROMPT,
        user_prompt=user_prompt,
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
    validated = ReadingGenerateResponse.model_validate(raw)

    # Extra cross-field checks.
    if not validated.questions:
        raise ValueError("AI response contained no questions.")

    seen_passages = {q.passage.strip() for q in validated.questions}
    if len(seen_passages) > 1:
        raise ValueError(
            "Each question's 'passage' field must match the top-level passage."
        )

    for i, q in enumerate(validated.questions):
        _validate_question(q, index=i, top_passage=validated.passage)

    set_id = uuid.uuid4().hex[:12]

    # Return as plain dict so FastAPI can serialise it.
    return {
        "set": validated.model_dump(),
        "set_id": set_id,
        "model": "openrouter/free",
        "generated_at": int(time.time()),
    }


def _validate_question(
    q: ReadingQuestionSchema,
    *,
    index: int,
    top_passage: str,
) -> None:
    """Per-question invariants the model may violate despite schema validation."""
    # Option text should not be empty after stripping.
    for opt in q.options:
        if not opt.strip():
            raise ValueError(f"Question {index + 1}: an option is empty.")
    # correctAnswer must reference an existing option.
    if q.correctAnswer >= len(q.options):
        raise ValueError(
            f"Question {index + 1}: correctAnswer index out of range."
        )
    # The repeated passage field should match the top-level passage.
    if q.passage.strip() != top_passage.strip():
        raise ValueError(
            f"Question {index + 1}: passage does not match the top-level passage."
        )
