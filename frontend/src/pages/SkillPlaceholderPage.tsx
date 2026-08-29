import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Construction, BookOpen, Headphones, Mic, Puzzle, type LucideIcon } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import { SKILL_BY_SLUG, type SkillSlug } from '../data/practice';

const iconMap: Record<SkillSlug, LucideIcon> = {
  reading: BookOpen,
  listening: Headphones,
  speaking: Mic,
  'sentence-building': Puzzle,
};

const skillNames: Record<string, string> = {
  reading: 'Reading',
  listening: 'Listening',
  speaking: 'Speaking',
  'sentence-building': 'Sentence Building',
};

export default function SkillPlaceholderPage() {
  const { skill = '' } = useParams<{ skill: string }>();
  const skillName = skillNames[skill] || 'Practice';
  const slug = skill as SkillSlug;
  const skillData = SKILL_BY_SLUG[slug];
  const Icon = iconMap[slug] ?? Construction;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <Breadcrumb
            items={[
              { label: 'Practice', path: '/practice' },
              { label: skillName },
            ]}
          />

          <div className="mt-8 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 ring-1 ring-inset ring-amber-200">
              {skillData ? (
                <Icon className="h-10 w-10 text-amber-600" />
              ) : (
                <Construction className="h-10 w-10 text-amber-600" />
              )}
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {skillName} Practice
            </h1>
            <p className="mt-3 text-lg text-slate-600">
              This practice module is coming next.
            </p>
            {skillData && (
              <p className="mt-2 text-sm text-slate-500">
                {skillData.questions} {skillData.questionsLabel.toLowerCase()} ·{' '}
                {skillData.duration} · {skillData.difficulty}
              </p>
            )}

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/practice" className="vp-btn-secondary w-full sm:w-auto">
                <ArrowLeft className="h-4 w-4" />
                All Skills
              </Link>
              <Link to="/" className="vp-btn-primary w-full sm:w-auto">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
