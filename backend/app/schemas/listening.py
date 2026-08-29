"""
Pydantic schemas for the Listening AI generation endpoint.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class ListeningQuestionSchema(BaseModel):
    """A single AI-generated listening comprehension question."""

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


class ListeningGenerateResponse(BaseModel):
    """Validated AI-generated listening test (1 script × 10 questions)."""

    title: str | None = Field(None, max_length=100)
    scene: str = Field(..., min_length=3, max_length=120)
    script: str = Field(..., min_length=200, max_length=3500)
    questions: list[ListeningQuestionSchema] = Field(
        ..., min_length=10, max_length=10
    )
