import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import SentenceWordChip from './SentenceWordChip';
import type { SentenceBuildingQuestion } from '../types/sentenceBuilding';

interface SentenceBuilderProps {
  question: SentenceBuildingQuestion;
  selectedWordIds: string[];
  onWordsChange: (wordIds: string[]) => void;
}

export default function SentenceBuilder({
  question,
  selectedWordIds,
  onWordsChange,
}: SentenceBuilderProps) {
  // Derive actual word objects from the question's scrambledWords
  const selectedWords = question.scrambledWords.filter((w) => selectedWordIds.includes(w.id));
  const availableWords = question.scrambledWords.filter(
    (w) => !selectedWordIds.includes(w.id)
  );

  const handleWordClick = (wordId: string) => {
    // If the word is already in the constructed sentence, remove it
    if (selectedWordIds.includes(wordId)) {
      const newIds = selectedWordIds.filter((id) => id !== wordId);
      setSelectedWordIds(newIds);
    } else {
      // Otherwise, add it to the constructed sentence
      const newIds = [...selectedWordIds, wordId];
      setSelectedWordIds(newIds);
    }
  };

  const setSelectedWordIds = (newIds: string[]) => {
    onWordsChange(newIds);
  };

  const handleRemove = (wordId: string) => {
    const newIds = selectedWordIds.filter((id) => id !== wordId);
    setSelectedWordIds(newIds);
  };

  const handleClear = () => {
    setSelectedWordIds([]);
  };

  return (
    <div className="space-y-6">
      {/* Words to arrange */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Words to Arrange
          </h3>
          <button
            type="button"
            onClick={handleClear}
            disabled={selectedWordIds.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {availableWords.length > 0 ? (
            availableWords.map((word) => (
              <SentenceWordChip
                key={word.id}
                word={word}
                isSelected={false}
                isInConstructed={false}
                onSelect={handleWordClick}
              />
            ))
          ) : (
            <p className="text-sm text-slate-400 italic">
              All words have been selected. Click a word in your sentence to remove it.
            </p>
          )}
        </div>
      </div>

      {/* Your sentence */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Your Sentence
        </h3>
        <div
          className={`mt-3 min-h-[88px] rounded-2xl border p-4 transition-colors ${
            selectedWords.length === 0
              ? 'border-slate-200 bg-slate-50/60'
              : 'border-blue-200 bg-blue-50/30'
          }`}
        >
          {selectedWords.length === 0 ? (
            <p className="text-sm text-slate-400 italic">
              Click the words above to build your sentence.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {selectedWords.map((word, idx) => (
                <SentenceWordChip
                  key={word.id}
                  word={word}
                  isSelected={true}
                  isInConstructed={true}
                  onRemove={handleRemove}
                  index={idx}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Helper text */}
      <p className="text-xs text-slate-500 text-center">
        Tip: Click a word to add it to your sentence. Click it again in your sentence to remove it.
      </p>
    </div>
  );
}