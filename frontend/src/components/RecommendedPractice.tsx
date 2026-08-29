import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { getSkillTheme } from '../utils/skillTheme';
import type { SkillMeta } from '../data/practice';

interface RecommendedPracticeProps {
  skill: SkillMeta;
  reason: string;
}

export default function RecommendedPractice({
  skill,
  reason,
}: RecommendedPracticeProps) {
  const theme = getSkillTheme(skill.color);
  const Icon = skill.icon;

  return (
    <section className="vp-section bg-slate-50">
      <div className="vp-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="vp-eyebrow">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              Recommended
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Recommended for you
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Based on your recent practice activity.
            </p>
          </div>
        </div>

        <div
          className={`mt-8 overflow-hidden rounded-3xl border ${theme.border} bg-white shadow-sm`}
        >
          <div className={`h-1.5 w-full bg-gradient-to-r ${theme.gradient}`} />
          <div className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
            {/* Icon */}
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${theme.bg} ring-1 ring-inset ${theme.ring}`}
            >
              <Icon className={`h-8 w-8 ${theme.text}`} />
            </div>

            {/* Content */}
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {skill.title}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">
                Practice {skill.title.toLowerCase()} fluently for 10 minutes
              </h3>
              <p className="mt-2 text-sm text-slate-600">{reason}</p>
            </div>

            {/* CTA */}
            <Link
              to={skill.path}
              className={`vp-btn-primary w-full shrink-0 bg-gradient-to-r ${theme.gradient} sm:w-auto`}
            >
              Start Session
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
