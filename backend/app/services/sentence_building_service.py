"""
Sentence Building practice generation service.

Builds a strict prompt, calls the OpenRouter-backed ai_service, and validates
the result against the Pydantic schema before returning it to the API layer.
"""

from __future__ import annotations

import re
import time
import uuid
from typing import Any

from app.schemas.sentence_building import (
    SentenceBuildingGenerateResponse,
    SentenceBuildingQuestionSchema,
)
from app.services import ai_service


# ---------------------------------------------------------------------------
# Prompt construction
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """\
You are an expert English-language grammar coach creating a set of 10 \
sentence-building practice questions. The user is shown a set of scrambled \
words and must arrange them into a grammatically correct sentence.

Strict output rules — follow ALL of them:

1. Output MUST be a single JSON object. No prose, no markdown, no code fences.
2. The JSON object MUST have these top-level keys:
     - "title": a short descriptive title (1-8 words), or null
     - "questions": an array of EXACTLY 10 question objects
3. Every question object MUST contain these 5 fields:
     - "id": a unique string identifier (e.g., "q1", "q2", etc.)
     - "scrambledWords": an array of word STRINGS (e.g., ["reads", "the", "book"])
     - "correctSentence": the complete grammatically correct sentence
     - "type": the question category (e.g., "Simple Present", "Past Tense",
       "Subject-Verb Agreement", "Prepositions", "Articles", "Conditionals",
       "Modals", "Question Formation", "Compound Sentences", "Passive Voice",
       "Workplace English", "Daily Conversation")
     - "explanation": a brief 1-3 sentence explanation of the grammar rule
4. The scrambledWords array MUST contain EVERY word needed to form the correctSentence,
   including articles (a, an, the), prepositions, and all required words.
   The words in scrambledWords MUST exactly match the words in correctSentence
   (same text, same count). For example:
     correctSentence: "She reads a book every day."
     scrambledWords:  ["book", "every", "she", "a", "reads", "day"]
     scrambledWords:  ["a", "reads", "she", "day", "every", "book"]
     WRONG:          ["book", "reads", "every", "day"]        (missing "she" and "a")
     WRONG:          ["book", "reads", "every", "day", "in"] (extra "in")
5. The scrambledWords MUST be genuinely shuffled — NOT in the correct order.
   At least 3 words must move from their correct position. Example:
     correctSentence: "She reads a book every day."
     scrambledWords:  ["a", "reads", "she", "day", "every", "book"]  ← WRONG (close to correct)
     scrambledWords:  ["book", "every", "she", "a", "reads", "day"]  ← WRONG (same order)
     scrambledWords:  ["day", "a", "book", "every", "reads", "she"]  ← CORRECT (genuinely shuffled)
6. scrambledWords must contain at least 4 words (to make the task meaningful).
7. The correctSentence must be grammatically correct English.
8. Avoid sentences where multiple word orders could reasonably be correct.
   Prefer sentences with a clear single correct arrangement.
9. Include a variety of difficulty levels and grammar topics across the 10 questions:
     - 3 Easy (4-6 words): basic tenses, simple sentences
     - 4 Medium (7-10 words): compound sentences, prepositions, articles
     - 3 Hard (11-15 words): complex tenses, conditionals, passive voice
10. Mix at least 6 different question types.
11. Use natural, professional English appropriate for adult learners.
12. Include appropriate punctuation in correctSentence (period, question mark, etc.)
13. Do NOT include extra words in scrambledWords that are NOT in correctSentence.
14. Do NOT include any words in correctSentence that are NOT in scrambledWords.

Here is a complete, valid example response (follow this EXACT format):
{
  "title": "Sentence Building Practice",
  "questions": [
    {
      "id": "q1",
      "scrambledWords": ["book", "every", "she", "a", "reads", "day"],
      "correctSentence": "She reads a book every day.",
      "type": "Simple Present",
      "explanation": "Use simple present tense for habitual actions. The subject comes before the verb."
    }
  ]
}

Respond with valid JSON only.
"""

_USER_PROMPT_TEMPLATE = """\
Generate a new sentence building practice set with exactly 10 questions. \
Return strictly the JSON object described in the system prompt. \
Do not reuse any sentences from previous sets.
"""


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def generate_sentence_building_set() -> dict[str, Any]:
    """
    Generate a fresh set of 10 sentence building questions via OpenRouter.

    Returns a dict with:
      - "set": the validated SentenceBuildingGenerateResponse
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
    if not isinstance(raw, dict):
        raise ValueError("AI response was not a JSON object.")

    if "questions" not in raw:
        for wrapper in ("response", "data", "result", "output", "set"):
            inner = raw.get(wrapper)
            if isinstance(inner, dict) and "questions" in inner:
                raw = inner
                break

    # Strict validation
    validated = SentenceBuildingGenerateResponse.model_validate(raw)

    if not validated.questions:
        raise ValueError("AI response contained no questions.")

    if len(validated.questions) != 10:
        raise ValueError(
            f"Expected exactly 10 questions, got {len(validated.questions)}."
        )

    # Per-question validation
    for i, q in enumerate(validated.questions):
        _validate_question(q, index=i)

    set_id = uuid.uuid4().hex[:12]

    return {
        "set": validated.model_dump(),
        "set_id": set_id,
        "model": "openrouter/free",
        "generated_at": int(time.time()),
    }


def _normalize_words(words: list[str]) -> list[str]:
    """Normalise a list of words for comparison: lower-case, strip non-alphanumeric."""
    return [re.sub(r"[^a-z0-9]", "", w.lower()) for w in words]


def _validate_question(q: SentenceBuildingQuestionSchema, *, index: int) -> None:
    """Per-question invariant checks the model may violate."""
    if not q.id:
        raise ValueError(f"Question {index + 1} is missing an ID.")
    if not q.scrambledWords:
        raise ValueError(
            f"Question {index + 1} ({q.id}) has empty scrambledWords."
        )
    if len(q.scrambledWords) < 4:
        raise ValueError(
            f"Question {index + 1} ({q.id}) has fewer than 4 words in scrambledWords."
        )
    if not q.correctSentence:
        raise ValueError(
            f"Question {index + 1} ({q.id}) has empty correctSentence."
        )
    if not q.explanation:
        raise ValueError(
            f"Question {index + 1} ({q.id}) has empty explanation."
        )

    # Words in scrambledWords must correspond to words in correctSentence
    # (modulo case, punctuation, whitespace)
    scrambled_norm = _normalize_words(q.scrambledWords)
    correct_words_norm = _normalize_words(
        re.split(r"\s+", q.correctSentence.strip())
    )
    # Remove empty strings
    correct_words_norm = [w for w in correct_words_norm if w]

    # Build a multiset comparison
    from collections import Counter

    if Counter(scrambled_norm) != Counter(correct_words_norm):
        raise ValueError(
            f"Question {index + 1} ({q.id}): scrambledWords do not match "
            f"the words in correctSentence. "
            f"scrambled={scrambled_norm}, correct={correct_words_norm}."
        )
