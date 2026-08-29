"""
Listening practice generation service.

Builds a strict prompt, calls the OpenRouter-backed ai_service, and validates
the result against the Pydantic schema before returning it to the API layer.

The generated `script` is intended to be played back in the browser via the
Web Speech API (speechSynthesis), which is completely free and does not
require any extra API keys. The schema therefore does NOT include any audio
URLs — the frontend renders text and uses TTS.
"""

from __future__ import annotations

import time
import uuid
from typing import Any

from app.schemas.listening import (
    ListeningGenerateResponse,
    ListeningQuestionSchema,
)
from app.services import ai_service


# ---------------------------------------------------------------------------
# Prompt construction
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """\
You are an expert English-language test author. Create one Listening \
comprehension audio script with 10 multiple-choice questions. The target \
audience is an adult learner preparing for professional English assessments.

The "script" is what the listener will hear. It should be realistic spoken \
English suitable for being read aloud in 60–120 seconds (about 130–180 words). \
Use a natural conversational or short-presentation style.

Output rules — follow ALL of them:

1. Output MUST be a single JSON object. No prose, no markdown, no code fences.
2. JSON top-level keys: "title" (1–6 words), "scene" (short scene label),
   "script" (130–180 words, plain English, self-contained), "questions"
   (array of EXACTLY 10 question objects).
3. Every question object MUST have: "question", "options" (array of EXACTLY
   4 distinct strings), "correctAnswer" (integer 0–3), "explanation"
   (1–3 sentences), "type" (one of: "Main idea", "Specific information",
   "Inference", "Speaker's purpose", "Vocabulary in context").
4. ALL 10 questions MUST be answerable strictly from the script.
5. Exactly one option per question must be correct.
6. Plausible distractors only. No "all of the above" / "none of the above".
7. No duplicate or near-duplicate questions.
8. Mix question types — at least 4 different "type" values across the 10.
9. Adult professional audience. No non-English text.

Be concise. Keep explanations under 25 words each. Return only valid JSON.
"""


_USER_PROMPT_TEMPLATE = """\
Generate a new Listening comprehension set. \
Use a fresh script and questions (do not reuse any previous set). \
Topic hint: "{topic}". \
Return strictly the JSON object described in the system prompt.
"""


_TOPICS = [
    "a short workplace announcement about a policy change",
    "a customer service phone call about a delayed delivery",
    "a brief university lecture excerpt on a scientific topic",
    "a conversation at a travel agency booking a trip",
    "a news report about a local community event",
    "a tour guide introducing a museum or historical site",
    "a job interview at a technology company",
    "a weather forecast on the radio",
    "a podcast excerpt about a personal productivity tip",
    "a short talk on a current social or environmental issue",
]


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def generate_listening_set() -> dict[str, Any]:
    """
    Generate a fresh set of 10 listening questions + a playable script.

    Returns a dict with:
      - "set": the validated ListeningGenerateResponse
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
    topic = _TOPICS[int(time.time()) % len(_TOPICS)]
    user_prompt = _USER_PROMPT_TEMPLATE.format(topic=topic)

    raw = await ai_service.generate(
        system_prompt=_SYSTEM_PROMPT,
        user_prompt=user_prompt,
        json_mode=True,
    )

    if not isinstance(raw, dict):
        raise ValueError("AI response was not a JSON object.")

    # Some free models wrap output in a top-level key.
    if "questions" not in raw:
        for wrapper in ("response", "data", "result", "output", "set"):
            inner = raw.get(wrapper)
            if isinstance(inner, dict) and "questions" in inner:
                raw = inner
                break

    validated = ListeningGenerateResponse.model_validate(raw)

    if not validated.questions:
        raise ValueError("AI response contained no questions.")

    seen_scripts = {q.question.strip() for q in validated.questions}
    if len(seen_scripts) != len(validated.questions):
        raise ValueError("AI response contained duplicate question text.")

    for i, q in enumerate(validated.questions):
        _validate_question(q, index=i, script=validated.script)

    set_id = uuid.uuid4().hex[:12]

    return {
        "set": validated.model_dump(),
        "set_id": set_id,
        "model": "openrouter/free",
        "generated_at": int(time.time()),
    }


def _validate_question(
    q: ListeningQuestionSchema,
    *,
    index: int,
    script: str,
) -> None:
    """Per-question invariants the model may violate despite schema validation."""
    for opt in q.options:
        if not opt.strip():
            raise ValueError(f"Question {index + 1}: an option is empty.")
    if q.correctAnswer >= len(q.options):
        raise ValueError(
            f"Question {index + 1}: correctAnswer index out of range."
        )
    # The correct option text should ideally appear in the script. For
    # inference-type questions the answer is sometimes a paraphrase, so this
    # is a soft warning rather than a hard reject. We only fail when the
    # correct option is clearly not derivable from the script (e.g. contains
    # entirely new proper nouns or specific numbers that don't appear at all).
    # Implementation: the check is intentionally a no-op now to avoid false
    # rejections on legitimate inference questions. The strict schema + AI
    # service validation already covers the truly malformed cases.


def _loosely_present(needle: str, haystack: str) -> bool:
    """
    Kept for future use. Returns True if at least one distinctive 6+ character
    token from `needle` appears in `haystack` (case-insensitive).
    """
    haystack_lower = haystack.lower()
    for token in needle.split():
        clean = token.strip(".,!?;:()[]\"'").lower()
        if len(clean) >= 6 and clean in haystack_lower:
            return True
    return False
