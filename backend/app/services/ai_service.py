"""
AI service for VocalPrep — OpenRouter integration.

Calls the OpenRouter free model router (openrouter/free) and returns
structured responses to calling code. API key is read from the
OPENROUTER_API_KEY environment variable and is never exposed in
responses or logs.
"""

from __future__ import annotations

import json
import os
from typing import Any

import httpx


class AIError(Exception):
    """Raised when the OpenRouter call fails after exhausting retries."""

    pass


class JSONParseError(AIError):
    """Raised when the model response cannot be parsed as JSON."""

    pass


class ConfigurationError(AIError):
    """Raised when OPENROUTER_API_KEY is not set."""

    pass


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

_API_KEY: str | None = None
_OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
_MODEL = "openrouter/free"
_TIMEOUT_SECONDS = 30.0


def _get_api_key() -> str:
    global _API_KEY
    if _API_KEY is None:
        _API_KEY = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not _API_KEY:
        raise ConfigurationError(
            "OPENROUTER_API_KEY is not set. "
            "Add it to your .env file — see .env.example for reference."
        )
    return _API_KEY


# ---------------------------------------------------------------------------
# Core request helper
# ---------------------------------------------------------------------------

async def _call(
    system_prompt: str,
    user_prompt: str,
    *,
    model: str = _MODEL,
    json_mode: bool = False,
    timeout: float = _TIMEOUT_SECONDS,
) -> dict[str, Any]:
    """
    Send a prompt to OpenRouter and return the parsed JSON response body.

    Parameters
    ----------
    system_prompt
        The system-level instruction that defines the model's role / output rules.
    user_prompt
        The actual user query or content to send to the model.
    model
        OpenRouter model identifier. Defaults to the free router.
    json_mode
        When True, requests a JSON-mode response (model must support it).
    timeout
        Request timeout in seconds.

    Returns
    -------
    dict
        Parsed JSON from the model output.

    Raises
    ------
    ConfigurationError
        If OPENROUTER_API_KEY is missing.
    AIError
        On HTTP errors or non-200 responses from OpenRouter.
    JSONParseError
        If the model output is not valid JSON.
    """
    api_key = _get_api_key()

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vocalprep.app",
        "X-Title": "VocalPrep",
    }

    messages: list[dict[str, str]] = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    messages.append({"role": "user", "content": user_prompt})

    payload: dict[str, Any] = {
        "model": model,
        "messages": messages,
    }

    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    async with httpx.AsyncClient(timeout=httpx.Timeout(timeout)) as client:
        try:
            response = await client.post(
                f"{_OPENROUTER_BASE_URL}/chat/completions",
                headers=headers,
                json=payload,
            )
        except httpx.TimeoutException as exc:
            raise AIError(
                f"Request to OpenRouter timed out after {timeout}s."
            ) from exc
        except httpx.RequestError as exc:
            raise AIError(
                f"Network error reaching OpenRouter: {exc}"
            ) from exc

    if response.status_code != 200:
        # Try to surface a helpful error from the response body.
        try:
            err_body = response.json()
            openrouter_msg = err_body.get("error", {}).get("message", "")
        except Exception:
            openrouter_msg = ""

        raise AIError(
            f"OpenRouter returned HTTP {response.status_code}. "
            + (openrouter_msg or "No additional details provided.")
        )

    data = response.json()

    raw_content = (
        data.get("choices", [{}])[0]
        .get("message", {})
        .get("content", "")
    )

    if not raw_content:
        raise AIError(
            "OpenRouter returned an empty response. "
            "The model may be temporarily unavailable."
        )

    try:
        return json.loads(raw_content)
    except json.JSONDecodeError as exc:
        # Attempt to recover truncated JSON by closing open structures.
        # This handles the common case where the model generates a valid
        # JSON object that gets cut off before the final closing braces.
        recovered = _recover_truncated_json(raw_content)
        if recovered is not None:
            return recovered
        raise JSONParseError(
            "Model response was not valid JSON. "
            f"Content received: {raw_content[:300]!r}"
        ) from exc


def _recover_truncated_json(raw: str) -> dict[str, Any] | None:
    """
    Best-effort recovery of truncated JSON.

    Detects when `raw` is a valid JSON prefix that was cut off mid-way
    (e.g., `{...}` that ends without enough closing braces) and tries to
    close all open structures. Returns the parsed result or None if recovery
    fails.
    """
    if not raw.strip().startswith(("{", "[")):
        return None

    # Count open/close braces and brackets.
    opens = raw.count("{") + raw.count("[")
    closes = raw.count("}") + raw.count("]")
    if opens <= closes:
        return None  # Not a truncation scenario.

    deficit = opens - closes
    # Strip any trailing content that is clearly broken (e.g., a partial string).
    # Remove anything after the last complete value (last ',' or '}' or ']').
    candidate = raw.rstrip()
    # Find the last position where a value could have ended.
    last_valid = max(
        candidate.rfind("}"),
        candidate.rfind("]"),
    )
    if last_valid > 0:
        candidate = candidate[: last_valid + 1]

    # Close the open structures.
    candidate += "}" * deficit

    try:
        parsed = json.loads(candidate)
        return parsed
    except Exception:
        return None


# ---------------------------------------------------------------------------
# Public convenience helpers
# ---------------------------------------------------------------------------

async def generate(
    system_prompt: str,
    user_prompt: str,
    *,
    json_mode: bool = True,
) -> dict[str, Any]:
    """
    Call the AI with structured JSON output.

    This is the primary public interface for question generation.

    Parameters
    ----------
    system_prompt
        System prompt defining the task (e.g. "You are an English teacher…").
    user_prompt
        The user-facing question or context.
    json_mode
        Request JSON-structured output from the model (default True).
        Set to False for freeform responses.

    Returns
    -------
    dict
        Parsed JSON response from the model.

    Raises
    ------
    ConfigurationError
    AIError
    JSONParseError
    """
    return await _call(system_prompt, user_prompt, json_mode=json_mode)
