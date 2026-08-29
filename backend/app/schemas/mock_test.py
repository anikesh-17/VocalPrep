"""
Pydantic schemas for the Mock Test AI generation endpoint.

The mock test combines all four skill sections (Reading, Listening, Speaking,
Sentence Building) in a single request. The response wraps the individual
generation responses from each skill's service.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, model_validator


# ---------------------------------------------------------------------------
# Per-section schemas (mirror the individual generation responses)
# ---------------------------------------------------------------------------

# ---- Reading -----------------------------------------------------------

class MockTestReadingQuestion(BaseModel):
    """A single AI-generated reading comprehension question for the mock test."""

    passage: str = Field(..., min_length=50, max_length=3500)
    question: str = Field(..., min_length=5, max_length=500)
    options: list[str] = Field(..., min_length=4, max_length=4)
    correctAnswer: int = Field(..., ge=0, le=3)
    explanation: str = Field(..., min_length=10, max_length=500)
    type: str | None = Field(None, max_length=50)

    model_config = {"extra": "forbid"}


class MockTestReadingSection(BaseModel):
    """The reading section of a mock test set."""

    title: str | None = Field(None, max_length=100)
    passage_title: str | None = Field(None, max_length=100)
    passage: str = Field(..., min_length=100, max_length=3500)
    questions: list[MockTestReadingQuestion] = Field(..., min_length=10, max_length=10)


# ---- Listening ---------------------------------------------------------

class MockTestListeningQuestion(BaseModel):
    """A single AI-generated listening comprehension question for the mock test."""

    question: str = Field(..., min_length=5, max_length=500)
    options: list[str] = Field(..., min_length=4, max_length=4)
    correctAnswer: int = Field(..., ge=0, le=3)
    explanation: str = Field(..., min_length=10, max_length=500)
    type: str | None = Field(None, max_length=50)


class MockTestListeningSection(BaseModel):
    """The listening section of a mock test set."""

    title: str | None = Field(None, max_length=100)
    scene: str = Field(..., min_length=10, max_length=500)
    script: str = Field(..., min_length=50, max_length=2000)
    questions: list[MockTestListeningQuestion] = Field(..., min_length=10, max_length=10)


# ---- Speaking ---------------------------------------------------------

class MockTestSpeakingQuestion(BaseModel):
    """A single AI-generated speaking prompt for the mock test."""

    id: str = Field(..., min_length=1, max_length=50)
    question: str = Field(..., min_length=10, max_length=500)
    type: str = Field(..., min_length=1, max_length=100)
    timeLimit: int = Field(..., ge=30, le=180)


class MockTestSpeakingSection(BaseModel):
    """The speaking section of a mock test set."""

    title: str | None = Field(None, max_length=100)
    questions: list[MockTestSpeakingQuestion] = Field(..., min_length=8, max_length=8)


# ---- Sentence Building ------------------------------------------------

class MockTestSentenceBuildingQuestion(BaseModel):
    """A single AI-generated sentence building question for the mock test."""

    id: str = Field(..., min_length=1, max_length=50)
    scrambledWords: list[str] = Field(..., min_length=4, max_length=30)
    correctSentence: str = Field(..., min_length=5, max_length=300)
    type: str = Field(..., min_length=1, max_length=100)
    explanation: str = Field(..., min_length=5, max_length=500)

    model_config = {"extra": "forbid"}


class MockTestSentenceBuildingSection(BaseModel):
    """The sentence building section of a mock test set."""

    title: str | None = Field(None, max_length=100)
    questions: list[MockTestSentenceBuildingQuestion] = Field(
        ..., min_length=10, max_length=10
    )


# ---------------------------------------------------------------------------
# Full mock test response — flattened (no hyphenated keys)
# ---------------------------------------------------------------------------

class MockTestGenerateResponse(BaseModel):
    """
    Validated AI-generated mock test combining all four skill sections.

    Each section is a top-level field so Python identifiers work cleanly.
    One or more sections may be None (generation failed for that section).
    The caller decides whether to fall back to hardcoded questions.
    """

    model: str = Field(default="openrouter/free", max_length=50)

    # Top-level section fields (flattened, no nesting)
    reading: MockTestReadingSection | None = Field(
        None,
        validation_alias="reading",
        serialization_alias="reading",
    )
    listening: MockTestListeningSection | None = Field(
        None,
        validation_alias="listening",
        serialization_alias="listening",
    )
    speaking: MockTestSpeakingSection | None = Field(
        None,
        validation_alias="speaking",
        serialization_alias="speaking",
    )
    # Python name uses underscore; maps to/from "sentence-building" in JSON
    sentence_building: MockTestSentenceBuildingSection | None = Field(
        None,
        validation_alias="sentence-building",
        serialization_alias="sentence-building",
    )

    # Individual set IDs for tracing
    reading_set_id: str | None = Field(None)
    listening_set_id: str | None = Field(None)
    speaking_set_id: str | None = Field(None)
    sentence_building_set_id: str | None = Field(None)

    model_config = {
        "populate_by_name": True,  # accept both Python names and aliases
    }

    @model_validator(mode="after")
    def check_at_least_one_section(self) -> "MockTestGenerateResponse":
        """Ensure at least one section was successfully generated."""
        if all(
            s is None
            for s in [
                self.reading,
                self.listening,
                self.speaking,
                self.sentence_building,
            ]
        ):
            raise ValueError(
                "All four skill sections failed to generate. "
                "Please try again."
            )
        return self
