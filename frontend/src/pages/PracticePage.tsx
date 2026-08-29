import Breadcrumb from '../components/Breadcrumb';
import PracticeOverview from '../components/PracticeOverview';
import PracticeAreaCard from '../components/PracticeAreaCard';
import DailyPracticeSection from '../components/DailyPracticeSection';
import RecommendedPractice from '../components/RecommendedPractice';
import PracticeMockTestCTA from '../components/PracticeMockTestCTA';
import { SKILLS, SKILL_BY_SLUG } from '../data/practice';

// Local placeholder data — to be wired to localStorage in a later phase.
const practiceStats = {
  totalAreas: SKILLS.length,
  overallScore: 78,
  totalSessions: 12,
  weeklyImprovement: 6,
  continuePath: SKILLS[0].path,
};

const weekStreak = {
  week: {
    Mon: true,
    Tue: true,
    Wed: true,
    Thu: false,
    Fri: true,
    Sat: false,
    Sun: false,
  } as const,
  streak: 3,
};

const recommendedSkill = SKILL_BY_SLUG.speaking;
const recommendedReason =
  'Your speaking score has the biggest room to grow. A 10-minute focused session will boost fluency and confidence.';

export default function PracticePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-8 sm:py-12">
        <Breadcrumb items={[{ label: 'Practice' }]} />

        {/* Header */}
        <div className="mt-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Practice
          </h1>
          <p className="mt-2 text-base text-slate-600 sm:text-lg">
            Choose a skill and start improving your English communication.
          </p>
        </div>

        {/* Overview */}
        <div className="mt-8">
          <PracticeOverview {...practiceStats} />
        </div>
      </main>

      {/* Practice Areas */}
      <section className="pb-8 sm:pb-12">
        <div className="vp-container">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Choose a skill
            </h2>
            <p className="mt-2 text-slate-600">
              Each area is designed to build one core communication skill with
              short, focused exercises.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {SKILLS.map((skill) => (
              <PracticeAreaCard key={skill.slug} skill={skill} />
            ))}
          </div>
        </div>
      </section>

      <DailyPracticeSection {...weekStreak} />

      <RecommendedPractice
        skill={recommendedSkill}
        reason={recommendedReason}
      />

      <PracticeMockTestCTA />
    </div>
  );
}
