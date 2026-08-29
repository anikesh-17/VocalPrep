"""
Pydantic schemas for the Sentence Building AI generation endpoint.
"""

from __future__ import annotations

import re

from pydantic import BaseModel, Field, field_validator, model_validator


# ---------------------------------------------------------------------------
# Question schemas
# ---------------------------------------------------------------------------

class SentenceBuildingWordSchema(BaseModel):
    """A word token in a sentence building question (returned by AI as a string)."""

    word: str = Field(..., min_length=1, max_length=50)
    # Note: the AI generates words as strings; the frontend assigns unique IDs.

    model_config = {"extra": "forbid"}


class SentenceBuildingQuestionSchema(BaseModel):
    """A single AI-generated sentence building question."""

    id: str = Field(..., min_length=1, max_length=50)
    scrambledWords: list[str] = Field(
        ...,
        min_length=4,
        max_length=30,
        description="Array of words to arrange (as strings, not SentenceWord objects)"
    )
    correctSentence: str = Field(
        ...,
        min_length=5,
        max_length=300,
        description="The correct complete sentence"
    )
    type: str = Field(..., min_length=1, max_length=100)
    explanation: str = Field(..., min_length=5, max_length=500)

    model_config = {"extra": "forbid"}

    @field_validator("scrambledWords")
    @classmethod
    def scrambled_words_not_empty(cls, v: list[str]) -> list[str]:
        if not v:
            raise ValueError("scrambledWords must not be empty.")
        return v

    @model_validator(mode="after")
    def check_word_integrity(self) -> "SentenceBuildingQuestionSchema":
        """
        Cross-field validation that runs after all individual fields are validated.

        1. Ensures scrambledWords multiset matches correctSentence word multiset
           (words in the two must be the same, ignoring case/punctuation).
        2. Ensures scrambledWords are not already in the correct order.
        """
        def _strip_word(s: str) -> str:
            return re.sub(r"[^a-z0-9]", "", s.lower())

        scrambled_norm = [_strip_word(w) for w in self.scrambledWords]

        # Parse correctSentence into normalised word list
        correct_words_norm = [
            _strip_word(w)
            for w in re.split(r"\s+", self.correctSentence.strip())
            if _strip_word(w)
        ]

        if sorted(scrambled_norm) != sorted(correct_words_norm):
            raise ValueError(
                f"Question {self.id!r}: scrambledWords word multiset does not match "
                f"the words in correctSentence. "
                f"scrambled={scrambled_norm}, correct={correct_words_norm}."
            )

        if scrambled_norm == correct_words_norm:
            raise ValueError(
                f"Question {self.id!r}: scrambledWords are already in the correct order. "
                f"They must be genuinely shuffled (at least 3 words must move)."
            )

        return self


class SentenceBuildingGenerateResponse(BaseModel):
    """Validated AI-generated sentence building test (10 questions)."""

    title: str | None = Field(None, max_length=100)
    questions: list[SentenceBuildingQuestionSchema] = Field(
        ...,
        min_length=10,
        max_length=10,
    )

    @field_validator("questions")
    @classmethod
    def questions_must_have_unique_ids(
        cls, v: list[SentenceBuildingQuestionSchema]
    ) -> list[SentenceBuildingQuestionSchema]:
        ids = [q.id for q in v]
        if len(ids) != len(set(ids)):
            raise ValueError("All question IDs must be unique within a set.")
        return v

    @model_validator(mode="after")
    def check_questions_are_unique(self) -> "SentenceBuildingGenerateResponse":
        """
        Ensure no two questions have the same correctSentence (case/punctuation
        insensitive). The AI is instructed to produce unique sentences; if it
        doesn't, we reject the set so the user does not see duplicates.
        """
        def _norm_sentence(s: str) -> str:
            return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()

        seen: dict[str, str] = {}
        for q in self.questions:
            norm = _norm_sentence(q.correctSentence)
            if not norm:
                continue
            if norm in seen:
                raise ValueError(
                    f"Duplicate question detected: questions {seen[norm]!r} "
                    f"and {q.id!r} share the same correctSentence."
                )
            seen[norm] = q.id
        return self
