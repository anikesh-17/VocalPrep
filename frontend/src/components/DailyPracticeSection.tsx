import { Check, Flame } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
type Day = (typeof DAYS)[number];

interface DailyPracticeSectionProps {
  /** Map of day → practiced (true) or not (false) */
  week: Record<Day, boolean>;
  /** Number of consecutive practiced days ending today */
  streak: number;
}

export default function DailyPracticeSection({
  week,
  streak,
}: DailyPracticeSectionProps) {
  return (
    <section className="vp-section bg-slate-50">
      <div className="vp-container">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            {/* Left: title + streak */}
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Daily Practice
              </h2>
              <p className="mt-1 text-sm text-slate-600 sm:text-base">
                Build a consistent English practice habit.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-50 to-amber-50 px-3.5 py-1.5 ring-1 ring-inset ring-orange-200">
                <Flame className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-semibold text-orange-700">
                  {streak} day practice streak
                </span>
              </div>
            </div>

            {/* Right: 7-day indicator */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                This week
              </p>
              <div className="mt-3 flex items-center gap-2 sm:gap-3">
                {DAYS.map((day) => {
                  const done = week[day];
                  return (
                    <DayCell key={day} day={day} done={done} />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DayCell({ day, done }: { day: Day; done: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors sm:h-10 sm:w-10 ${
          done
            ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-sm shadow-blue-500/30'
            : 'bg-slate-100 text-slate-400 ring-1 ring-inset ring-slate-200'
        }`}
        aria-label={`${day} ${done ? 'completed' : 'not completed'}`}
      >
        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : '—'}
      </div>
      <span
        className={`text-[10px] font-medium uppercase tracking-wider sm:text-xs ${
          done ? 'text-slate-700' : 'text-slate-400'
        }`}
      >
        {day}
      </span>
    </div>
  );
}
