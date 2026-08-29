"""
Pydantic schemas for the Speaking AI generation endpoint.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class SpeakingQuestionSchema(BaseModel):
    """A single AI-generated speaking prompt/question."""

    id: str = Field(..., min_length=1, max_length=50, description="Unique identifier for the question")
    question: str = Field(
        ...,
        min_length=10,
        max_length=500,
        description="The speaking prompt or question to respond to"
    )
    type: str = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Category/type of the question (e.g., 'Personal Experience', 'Opinion')"
    )
    timeLimit: int = Field(
        ...,
        ge=30,
        le=180,
        description="Recommended time limit in seconds for the response"
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "q1",
                "question": "Describe a challenge you faced and how you overcame it.",
                "type": "Personal Experience",
                "timeLimit": 60
            }
        }
    }


class SpeakingGenerateResponse(BaseModel):
    """Validated AI-generated speaking practice set (8 questions)."""

    title: str | None = Field(None, max_length=100, description="Optional title for this practice set")
    questions: list[SpeakingQuestionSchema] = Field(
        ...,
        min_length=8,
        max_length=8,
        description="Exactly 8 speaking practice questions"
    )

    @field_validator("questions")
    @classmethod
    def questions_must_be_unique(cls, v: list[SpeakingQuestionSchema]) -> list[SpeakingQuestionSchema]:
        """Ensure all question IDs are unique within the set."""
        ids = [q.id for q in v]
        if len(ids) != len(set(ids)):
            raise ValueError("All question IDs must be unique within a set.")
        return v

    @field_validator("questions")
    @classmethod
    def questions_must_be_varied(cls, v: list[SpeakingQuestionSchema]) -> list[SpeakingQuestionSchema]:
        """Ensure question types are varied across the set."""
        types = [q.type for q in v]
        if len(set(types)) < 2:
            raise ValueError("Questions should include at least 2 different types.")
        return v
