"""
Pydantic schemas for the Reading AI generation endpoint.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class ReadingOptionSchema(BaseModel):
    """A single multiple-choice option."""

    value: str = Field(..., min_length=1, max_length=500)


class ReadingQuestionSchema(BaseModel):
    """A single AI-generated reading comprehension question."""

    passage: str = Field(..., min_length=50, max_length=3500)
    question: str = Field(..., min_length=5, max_length=500)
    options: list[str] = Field(..., min_length=4, max_length=4)
    correctAnswer: int = Field(..., ge=0, le=3)
    explanation: str = Field(..., min_length=10, max_length=500)
    type: str | None = Field(None, max_length=50)

    @field_validator("options")
    @classmethod
    def options_must_be_distinct(cls, v: list[str]) -> list[str]:
        if len(set(v)) != len(v):
            raise ValueError("All four options must be distinct.")
        return v


class ReadingGenerateResponse(BaseModel):
    """Validated AI-generated reading test (1 passage × 10 questions)."""

    title: str | None = Field(None, max_length=100)
    passage_title: str | None = Field(None, max_length=100)
    passage: str = Field(..., min_length=100, max_length=3500)
    questions: list[ReadingQuestionSchema] = Field(..., min_length=10, max_length=10)
