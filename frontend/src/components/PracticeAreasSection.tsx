import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Mic, Type, ArrowRight, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type SkillKey = 'reading' | 'listening' | 'speaking' | 'sentenceBuilding';

interface PracticeArea {
  key: SkillKey;
  title: string;
  description: string;
  icon: LucideIcon;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  path: string;
  accent: string;
  iconBg: string;
  iconColor: string;
}

const practiceAreas: PracticeArea[] = [
  {
    key: 'reading',
    title: 'Reading',
    description:
      'Comprehend short passages and answer questions to test your understanding of written English.',
    icon: BookOpen,
    difficulty: 'Beginner',
    duration: '5–10 min',
    path: '/practice/reading',
    accent: 'from-sky-500 to-blue-500',
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
  },
  {
    key: 'listening',
    title: 'Listening',
    description:
      'Listen to audio clips and respond to questions that measure how well you understand spoken English.',
    icon: Headphones,
    difficulty: 'Intermediate',
    duration: '5–10 min',
    path: '/practice/listening',
    accent: 'from-violet-500 to-purple-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
  {
    key: 'speaking',
    title: 'Speaking',
    description:
      'Record responses to prompts and build fluency, pronunciation, and confidence in spoken English.',
    icon: Mic,
    difficulty: 'Advanced',
    duration: '8–12 min',
    path: '/practice/speaking',
    accent: 'from-rose-500 to-pink-500',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
  },
  {
    key: 'sentenceBuilding',
    title: 'Sentence Building',
    description:
      'Rearrange and construct grammatically correct sentences to sharpen grammar and word order.',
    icon: Type,
    difficulty: 'Beginner',
    duration: '4–8 min',
    path: '/practice/sentence-building',
    accent: 'from-amber-500 to-orange-500',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
];

const difficultyStyles: Record<PracticeArea['difficulty'], string> = {
  Beginner: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Intermediate: 'bg-blue-50 text-blue-700 ring-blue-200',
  Advanced: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export default function PracticeAreasSection() {
  return (
    <section className="vp-section bg-white">
      <div className="vp-container">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="vp-eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Practice Areas
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Sharpen every core communication skill
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Choose a focused area to practice. Each skill includes short
            exercises designed to build fluency, accuracy, and confidence.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {practiceAreas.map((area) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.key}
                to={area.path}
                className="vp-card group flex flex-col p-6"
              >
                {/* Icon */}
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${area.iconBg} ring-1 ring-inset ring-slate-200/60`}
                >
                  <Icon className={`h-6 w-6 ${area.iconColor}`} />
                </div>

                {/* Title */}
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {area.title}
                </h3>

                {/* Description */}
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {area.description}
                </p>

                {/* Meta */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${difficultyStyles[area.difficulty]}`}
                  >
                    {area.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <Clock className="h-3 w-3" />
                    {area.duration}
                  </span>
                </div>

                {/* CTA */}
                <div className="mt-6 flex items-center text-sm font-semibold text-blue-600">
                  Practice
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>

                {/* Bottom accent line */}
                <div
                  className={`mt-6 h-1 w-12 rounded-full bg-gradient-to-r ${area.accent} opacity-0 transition-opacity group-hover:opacity-100`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
