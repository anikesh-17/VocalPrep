"""
Pydantic schemas for the Speaking AI evaluation endpoint.

Defines the strict shape of the AI evaluation response, validated on the server
before being returned to the frontend. All scores are integers 0–100.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class SpeakingEvaluationSchema(BaseModel):
    """AI evaluation of a single speaking response."""

    score: int = Field(..., ge=0, le=100, description="Overall speaking score (0-100)")
    relevance: int = Field(
        ..., ge=0, le=100, description="Relevance to the question (0-100)"
    )
    fluency: int = Field(
        ..., ge=0, le=100, description="Fluency of speech (0-100)"
    )
    grammar: int = Field(
        ..., ge=0, le=100, description="Grammar accuracy (0-100)"
    )
    vocabulary: int = Field(
        ..., ge=0, le=100, description="Vocabulary range and usage (0-100)"
    )
    organization: int = Field(
        ..., ge=0, le=100, description="Organization/structure (0-100)"
    )
    strengths: list[str] = Field(
        ..., min_items=1,
        description="List of strengths in the user's response"
    )
    improvements: list[str] = Field(
        ..., min_items=1,
        description="List of areas for improvement"
    )
    feedback: str = Field(
        ..., min_length=1,
        description="Short AI-generated feedback message"
    )

    @field_validator("score", "relevance", "fluency", "grammar", "vocabulary", "organization")
    @classmethod
    def scores_must_be_0_to_100(cls, v: int) -> int:
        if v < 0 or v > 100:
            raise ValueError("Score must be between 0 and 100.")
        return v

    @field_validator("strengths")
    @classmethod
    def strengths_must_be_non_empty(cls, v: list[str]) -> list[str]:
        if not v:
            raise ValueError("Strengths list must not be empty.")
        return v

    @field_validator("improvements")
    @classmethod
    def improvements_must_be_non_empty(cls, v: list[str]) -> list[str]:
        if not v:
            raise ValueError("Improvements list must not be empty.")
        return v

    @field_validator("feedback")
    @classmethod
    def feedback_must_be_non_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Feedback must not be empty.")
        return v

    model_config = {
        "json_schema_extra": {
            "example": {
                "score": 82,
                "relevance": 85,
                "fluency": 80,
                "grammar": 78,
                "vocabulary": 84,
                "organization": 82,
                "strengths": [
                    "Good use of descriptive vocabulary",
                    "Clear organization with logical flow"
                ],
                "improvements": [
                    "Reduce filler words like 'um' and 'uh'",
                    "Work on sentence variety and complexity"
                ],
                "feedback": "Overall strong performance with room for minor refinements in fluency and grammatical range."
            }
        }
    }