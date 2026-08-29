import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Award, Activity, TrendingUp } from 'lucide-react';

interface PracticeOverviewProps {
  totalAreas: number;
  overallScore: number;
  totalSessions: number;
  weeklyImprovement: number;
  /** First skill area the user can jump to (for "Continue" CTA) */
  continuePath: string;
}

export default function PracticeOverview({
  totalAreas,
  overallScore,
  totalSessions,
  weeklyImprovement,
  continuePath,
}: PracticeOverviewProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {/* Subtle background mesh */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(at 0% 0%, rgba(59,130,246,0.06) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(139,92,246,0.05) 0px, transparent 50%)',
        }}
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Stats */}
        <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          <Stat
            icon={Layers}
            label="Practice Areas"
            value={totalAreas.toString()}
            iconClass="bg-sky-50 text-sky-600"
          />
          <Stat
            icon={Award}
            label="Overall Score"
            value={overallScore.toString()}
            unit="/ 100"
            iconClass="bg-violet-50 text-violet-600"
          />
          <Stat
            icon={Activity}
            label="Total Sessions"
            value={totalSessions.toString()}
            iconClass="bg-rose-50 text-rose-600"
          />
          <Stat
            icon={TrendingUp}
            label="This Week"
            value={`+${weeklyImprovement}`}
            unit=" pts"
            iconClass="bg-emerald-50 text-emerald-600"
          />
        </div>

        {/* CTA */}
        <div className="flex shrink-0 lg:pl-6">
          <Link to={continuePath} className="vp-btn-primary w-full lg:w-auto">
            Continue Practice
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  unit?: string;
  iconClass: string;
}

function Stat({ icon: Icon, label, value, unit, iconClass }: StatProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="flex items-baseline gap-0.5">
          <span className="text-xl font-bold text-slate-900 sm:text-2xl">
            {value}
          </span>
          {unit && (
            <span className="text-xs font-medium text-slate-400">{unit}</span>
          )}
        </p>
      </div>
    </div>
  );
}
