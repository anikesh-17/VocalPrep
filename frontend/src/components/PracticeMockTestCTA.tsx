import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Clock, Sparkles } from 'lucide-react';

export default function PracticeMockTestCTA() {
  return (
    <section className="vp-section bg-slate-50">
      <div className="vp-container">
        <div className="relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-slate-800 to-slate-900 px-6 py-10 sm:px-10 sm:py-12">
          {/* Decorative background */}
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-600/10 blur-3xl" />
          </div>

          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            {/* Content */}
            <div className="flex-1">
              <span className="vp-eyebrow border-slate-700/80 bg-slate-800/80 text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                Full Assessment
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Ready for the full assessment?
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Take a complete mock test covering multiple English
                communication skills. Practice all areas in one timed
                session.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Pill icon={ClipboardList}>4 core skills</Pill>
                <Pill icon={Clock}>Timed sections</Pill>
                <Pill icon={Sparkles}>Detailed feedback</Pill>
              </div>
            </div>

            {/* CTA */}
            <Link
              to="/mock-test"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all duration-200 ease-out hover:from-blue-400 hover:to-indigo-400 hover:shadow-blue-400/40 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 lg:w-auto"
            >
              Take Mock Test
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pill({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-700/60 px-3 py-1.5 text-sm font-medium text-slate-300 ring-1 ring-inset ring-slate-600/50">
      <Icon className="h-3.5 w-3.5 text-blue-300" />
      {children}
    </span>
  );
}
