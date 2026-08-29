"""
Mock Test generation service.

Combines all four skill sections (Reading, Listening, Speaking, Sentence
Building) into a single mock test by calling the per-skill AI services.

Uses asyncio.gather to call all four generators concurrently for speed.
Each section is generated independently — if one fails (e.g. rate limit),
the others are still returned (unless ALL four fail).
"""

from __future__ import annotations

import asyncio
import time
import uuid
from typing import Any

from app.schemas.mock_test import MockTestGenerateResponse
from app.services import (
    ai_service,
    listening_service,
    reading_service,
    sentence_building_service,
    speaking_service,
)


async def _safe_generate(
    name: str,
    coro,
) -> tuple[str, str | None, dict[str, Any] | None, str | None]:
    """
    Run a generation coroutine and capture either its result or its error.

    Returns: (name, set_id, set_dict, error_message)
    """
    try:
        result = await coro
        return (
            name,
            result.get("set_id"),
            result.get("set"),
            None,
        )
    except ai_service.ConfigurationError as exc:
        return (name, None, None, f"configuration_error: {exc}")
    except ai_service.AIError as exc:
        return (name, None, None, f"ai_error: {exc}")
    except (ValueError, TypeError) as exc:
        return (name, None, None, f"validation_error: {exc}")
    except Exception as exc:  # pragma: no cover — defensive
        return (name, None, None, f"unexpected_error: {exc}")


async def generate_mock_test() -> dict[str, Any]:
    """
    Generate a fresh mock test combining all four skill sections via OpenRouter.

    Calls the four per-skill generators concurrently. Each section is
    independent — if one fails, the others are still returned. Only when
    ALL four fail does the route layer return a 502.

    Returns a dict with:
      - "set": the validated MockTestGenerateResponse
      - "set_id": a short unique id for this combined mock test
      - "model": the model used
      - "generated_at": unix timestamp
      - "section_errors": dict of per-section error messages (if any)

    Raises
    ------
    ai_service.AIError
        On any AI call / network / JSON failure that prevents all sections.
    ValueError
        If the combined response cannot be validated.
    """
    # Run all four generation calls concurrently for speed.
    reading_task = _safe_generate("reading", reading_service.generate_reading_set())
    listening_task = _safe_generate(
        "listening", listening_service.generate_listening_set()
    )
    speaking_task = _safe_generate(
        "speaking", speaking_service.generate_speaking_set()
    )
    sb_task = _safe_generate(
        "sentence-building",
        sentence_building_service.generate_sentence_building_set(),
    )

    results = await asyncio.gather(
        reading_task,
        listening_task,
        speaking_task,
        sb_task,
        return_exceptions=False,
    )

    sections: dict[str, dict[str, Any] | None] = {
        "reading": None,
        "listening": None,
        "speaking": None,
        "sentence-building": None,
    }
    section_set_ids: dict[str, str | None] = {
        "reading": None,
        "listening": None,
        "speaking": None,
        "sentence-building": None,
    }
    section_errors: dict[str, str] = {}

    for name, set_id, set_data, error in results:
        sections[name] = set_data
        section_set_ids[name] = set_id
        if error is not None:
            section_errors[name] = error

    combined = {
        "model": "openrouter/free",
        "reading": sections["reading"],
        "listening": sections["listening"],
        "speaking": sections["speaking"],
        "sentence-building": sections["sentence-building"],
        "reading_set_id": section_set_ids["reading"],
        "listening_set_id": section_set_ids["listening"],
        "speaking_set_id": section_set_ids["speaking"],
        "sentence_building_set_id": section_set_ids["sentence-building"],
    }

    # Strict validation — raises ValueError on any structural problem.
    validated = MockTestGenerateResponse.model_validate(combined)

    set_id = uuid.uuid4().hex[:12]

    return {
        "set": validated.model_dump(by_alias=True),
        "set_id": set_id,
        "model": "openrouter/free",
        "generated_at": int(time.time()),
        "section_errors": section_errors,
    }
