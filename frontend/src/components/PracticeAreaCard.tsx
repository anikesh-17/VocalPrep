import { Link } from 'react-router-dom';
import { ArrowRight, Clock, BarChart2 } from 'lucide-react';
import type { SkillMeta } from '../data/practice';
import { getSkillTheme, type SkillColor } from '../utils/skillTheme';

interface PracticeAreaCardProps {
  skill: SkillMeta;
}

const difficultyClassMap: Record<SkillColor, string> = {
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
};

const ctaGradientMap: Record<SkillColor, string> = {
  sky: 'from-sky-500 to-blue-500',
  violet: 'from-violet-500 to-purple-500',
  rose: 'from-rose-500 to-pink-500',
  amber: 'from-amber-500 to-orange-500',
};

const ctaHoverGradientMap: Record<SkillColor, string> = {
  sky: 'hover:from-sky-400 hover:to-blue-400',
  violet: 'hover:from-violet-400 hover:to-purple-400',
  rose: 'hover:from-rose-400 hover:to-pink-400',
  amber: 'hover:from-amber-400 hover:to-orange-400',
};

const ctaShadowMap: Record<SkillColor, string> = {
  sky: 'shadow-sky-500/25 hover:shadow-sky-500/40',
  violet: 'shadow-violet-500/25 hover:shadow-violet-500/40',
  rose: 'shadow-rose-500/25 hover:shadow-rose-500/40',
  amber: 'shadow-amber-500/25 hover:shadow-amber-500/40',
};

export default function PracticeAreaCard({ skill }: PracticeAreaCardProps) {
  const theme = getSkillTheme(skill.color);
  const Icon = skill.icon;

  return (
    <div
      className={`vp-card flex flex-col overflow-hidden border ${theme.border} ${theme.hoverBg} ${theme.hoverBorder}`}
    >
      {/* Colored top bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${theme.gradient}`} />

      <div className="flex flex-1 flex-col p-6">
        {/* Icon + Title */}
        <div className="flex items-start justify-between gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.bg} ring-1 ring-inset ${theme.ring}`}
          >
            <Icon className={`h-7 w-7 ${theme.text}`} />
          </div>
          <h3 className="text-xl font-semibold text-slate-900">{skill.title}</h3>
        </div>

        {/* Description */}
        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
          {skill.description}
        </p>

        {/* Meta pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {/* Difficulty */}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${difficultyClassMap[skill.color]}`}
          >
            <BarChart2 className="h-3 w-3" />
            {skill.difficulty}
          </span>

          {/* Duration */}
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            <Clock className="h-3 w-3" />
            {skill.duration}
          </span>

          {/* Questions */}
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {skill.questions} {skill.questionsLabel}
          </span>
        </div>

        {/* CTA Button */}
        <div className="mt-6">
          <Link
            to={skill.path}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 ease-out hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${ctaGradientMap[skill.color]} ${ctaHoverGradientMap[skill.color]} ${ctaShadowMap[skill.color]}`}
          >
            {skill.cta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
