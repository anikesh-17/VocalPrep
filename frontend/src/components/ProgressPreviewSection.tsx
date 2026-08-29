import { Link } from 'react-router-dom';
import { TrendingUp, ArrowRight, BookOpen, Headphones, Mic, Type, Award } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface SkillScore {
  key: string;
  label: string;
  score: number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  ringColor: string;
}

const skillScores: SkillScore[] = [
  {
    key: 'reading',
    label: 'Reading',
    score: 82,
    icon: BookOpen,
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
    ringColor: 'stroke-sky-500',
  },
  {
    key: 'listening',
    label: 'Listening',
    score: 76,
    icon: Headphones,
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    ringColor: 'stroke-violet-500',
  },
  {
    key: 'speaking',
    label: 'Speaking',
    score: 71,
    icon: Mic,
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    ringColor: 'stroke-rose-500',
  },
  {
    key: 'sentenceBuilding',
    label: 'Sentence Building',
    score: 85,
    icon: Type,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    ringColor: 'stroke-amber-500',
  },
];

export default function ProgressPreviewSection() {
  const overall = Math.round(
    skillScores.reduce((sum, s) => sum + s.score, 0) / skillScores.length
  );

  return (
    <section className="vp-section bg-slate-50">
      <div className="vp-container">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="vp-eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Your Progress
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Track your improvement over time
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            A clear snapshot of your strengths and the skills that need a little
            more attention.
          </p>
        </div>

        {/* Dashboard Card */}
        <div className="mt-14 mx-auto max-w-5xl">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {/* Overall Score */}
              <div className="lg:col-span-1 lg:border-r lg:border-slate-200 lg:pr-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Overall Score
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-6xl font-bold tracking-tight text-slate-900">
                    {overall}
                  </span>
                  <span className="text-lg font-medium text-slate-400">/ 100</span>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                  <TrendingUp className="h-4 w-4" />
                  +6 points this week
                </div>

                <div className="mt-5 space-y-2">
                  <ScoreBar label="Pronunciation" value={74} color="bg-emerald-500" />
                  <ScoreBar label="Fluency" value={80} color="bg-blue-500" />
                  <ScoreBar label="Vocabulary" value={78} color="bg-violet-500" />
                  <ScoreBar label="Grammar" value={82} color="bg-amber-500" />
                </div>
              </div>

              {/* Skill Cards */}
              <div className="lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  By Skill
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {skillScores.map((skill) => (
                    <SkillScoreCard key={skill.key} skill={skill} />
                  ))}
                </div>

                {/* Recent activity placeholder */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Recent Sessions
                    </p>
                    <span className="text-xs font-medium text-slate-400">
                      Last 7 days
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {[
                      { day: 'Mon', score: 72 },
                      { day: 'Tue', score: 75 },
                      { day: 'Wed', score: 78 },
                      { day: 'Fri', score: 80 },
                      { day: 'Sun', score: 78 },
                    ].map((day) => (
                      <div key={day.day} className="flex items-center gap-3">
                        <span className="w-8 text-xs font-medium text-slate-500">
                          {day.day}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                            style={{ width: `${day.score}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-xs font-semibold text-slate-700">
                          {day.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
              <p className="text-xs text-slate-500">
                Sample preview — your real results will appear here as you practice.
              </p>
              <Link
                to="/progress"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View full progress
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScoreBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-semibold text-slate-700">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function SkillScoreCard({ skill }: { skill: SkillScore }) {
  const Icon = skill.icon;
  const circumference = 2 * Math.PI * 22;
  const offset = circumference - (skill.score / 100) * circumference;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 50 50">
          <circle
            cx="25"
            cy="25"
            r="22"
            fill="none"
            className="stroke-slate-100"
            strokeWidth="4"
          />
          <circle
            cx="25"
            cy="25"
            r="22"
            fill="none"
            className={skill.ringColor}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <Icon
          className={`absolute h-5 w-5 ${skill.color}`}
          strokeWidth={2.5}
        />
      </div>
      <p className="mt-2 text-lg font-bold text-slate-900">{skill.score}</p>
      <p className="text-xs font-medium text-slate-500">{skill.label}</p>
    </div>
  );
}
