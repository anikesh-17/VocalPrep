import type { ListeningQuestion as ListeningQuestionType } from '../types/listening';
import MultipleChoiceQuestion from './MultipleChoiceQuestion';

interface ListeningQuestionProps {
  question: ListeningQuestionType;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

export default function ListeningQuestion({
  question,
  selectedIndex,
  onSelect,
}: ListeningQuestionProps) {
  return (
    <div className="space-y-3">
      <MultipleChoiceQuestion
        question={{
          id: question.id,
          passage: question.scene,
          question: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
          type: question.type,
        }}
        selectedIndex={selectedIndex}
        onSelect={onSelect}
      />
    </div>
  );
}
