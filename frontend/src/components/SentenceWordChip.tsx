import { GripVertical, X } from 'lucide-react';
import type { SentenceWord } from '../types/sentenceBuilding';

interface SentenceWordChipProps {
  word: SentenceWord;
  isSelected?: boolean;
  isInConstructed?: boolean;
  onSelect?: (wordId: string) => void;
  onRemove?: (wordId: string) => void;
  index?: number;
}

export default function SentenceWordChip({
  word,
  isSelected = false,
  isInConstructed = false,
  onSelect,
  onRemove,
  index,
}: SentenceWordChipProps) {
  const baseClasses = 'flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 border cursor-pointer';

  const stateClasses = isSelected
    ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-300 text-blue-900 shadow-md'
    : isInConstructed
      ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/40';

  const dragClasses = isInConstructed && onRemove ? 'grab cursor-grab hover:grabbing' : '';

  return (
    <div
      className={`inline-flex ${baseClasses} ${stateClasses} ${dragClasses}`}
      onClick={() => {
        if (isInConstructed && onRemove) {
          // Don't trigger select when removing
        } else {
          onSelect?.(word.id);
        }
      }}
    >
      <span className="flex-1 text-center">{word.text}</span>

      {isInConstructed && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(word.id);
          }}
          className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
          aria-label="Remove word"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {isInConstructed && (
        <GripVertical className="ml-1.5 h-4 w-4 text-slate-400 hover:text-slate-600" />
      )}

      {index !== undefined && isInConstructed && (
        <span className="ml-1.5 text-xs text-slate-400 font-normal">
          {index + 1}
        </span>
      )}
    </div>
  );
}