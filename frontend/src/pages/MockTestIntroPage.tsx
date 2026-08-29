import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Headphones, Mic, Puzzle, ArrowRight, Clock, Sparkles, BarChart3, ShieldCheck } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

/** The four skill cards shown on the mock test intro. */
const SKILL_CARDS = [
  {
    icon: BookOpen,
    title: 'Reading',
    color: 'sky',
    description: 'Read passages and answer comprehension questions.',
  },
  {
    icon: Headphones,
    title: 'Listening',
    color: 'violet',
    description: 'Listen to audio clips and respond to questions.',
  },
  {
    icon: Mic,
    title: 'Speaking',
    color: 'rose',
    description: 'Record spoken responses to prompts.',
  },
  {
    icon: Puzzle,
    title: 'Sentence Building',
    color: 'amber',
    description: 'Arrange scrambled words into correct sentences.',
  },
] as const;

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: '4 Core Skills',
    description: 'One complete assessment covering all communication skills.',
  },
  {
    icon: Clock,
    title: 'Timed Sections',
    description: 'Practice under realistic test conditions.',
  },
  {
    icon: BarChart3,
    title: 'Detailed Feedback',
    description: 'Review every question with explanations.',
  },
] as const;

/** Tailwind color classes per skill card. */
const COLOR_MAP: Record<string, { bg: string; ring: string; text: string; gradient: string }> = {
  sky: { bg: 'bg-sky-50', ring: 'ring-sky-200', text: 'text-sky-600', gradient: 'from-sky-500 to-blue-500' },
  violet: { bg: 'bg-violet-50', ring: 'ring-violet-200', text: 'text-violet-600', gradient: 'from-violet-500 to-purple-500' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-200', text: 'text-rose-600', gradient: 'from-rose-500 to-pink-500' },
  amber: { bg: 'bg-amber-50', ring: 'ring-amber-200', text: 'text-amber-600', gradient: 'from-amber-500 to-orange-500' },
};

export default function MockTestIntroPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {/* Breadcrumb */}
          <Breadcrumb items={[{ label: 'Mock Test' }]} />

          {/* Hero card */}
          <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {/* Colored top bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />

            <div className="p-6 text-center sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-8 w-8 text-white">
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>

              <span className="vp-eyebrow mt-6 inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" />
                Complete Assessment
              </span>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Full English Communication Mock Test
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-base text-slate-600 sm:text-lg">
                Test your Reading, Listening, Speaking, and Sentence Building skills in one complete assessment.
              </p>

              {/* Skill cards */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SKILL_CARDS.map((skill) => {
                  const colors = COLOR_MAP[skill.color];
                  const Icon = skill.icon;
                  return (
                    <div
                      key={skill.title}
                      className={`rounded-2xl border border-slate-200 ${colors.bg} p-4 text-center transition-transform hover:-translate-y-0.5`}
                    >
                      <div
                        className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-inset ${colors.ring}`}
                      >
                        <Icon className={`h-5 w-5 ${colors.text}`} />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-800">{skill.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{skill.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Highlights */}
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-left"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-inset ring-slate-200">
                        <Icon className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTAs */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => navigate('/mock-test/test')}
                  className="vp-btn-primary justify-center"
                >
                  Start Mock Test
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link to="/practice" className="vp-btn-secondary justify-center">
                  Back to Practice
                </Link>
              </div>

              <p className="mt-5 text-xs text-slate-500">
                Your progress is saved locally in your browser. No account required.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
