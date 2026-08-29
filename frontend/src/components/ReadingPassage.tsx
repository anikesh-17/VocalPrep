import { Quote } from 'lucide-react';

interface ReadingPassageProps {
  passage: string;
  questionNumber: number;
}

export default function ReadingPassage({
  passage,
  questionNumber,
}: ReadingPassageProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header strip */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Quote className="h-3.5 w-3.5 text-sky-600" />
          Reading Passage
        </div>
        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-200">
          Q{questionNumber}
        </span>
      </div>

      {/* Body */}
      <div className="px-5 py-6 sm:px-7 sm:py-7">
        <p className="text-base leading-7 text-slate-800 sm:text-lg sm:leading-8">
          {passage}
        </p>
      </div>
    </article>
  );
}
