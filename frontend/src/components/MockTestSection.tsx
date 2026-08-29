import { Link } from 'react-router-dom';
import { ClipboardList, Clock, Zap, Brain, ArrowRight, Check } from 'lucide-react';

const features = [
  {
    icon: ClipboardList,
    title: '4 Core Skills',
    description: 'Reading, listening, speaking, and sentence building in one complete test.',
  },
  {
    icon: Clock,
    title: 'Timed Sections',
    description: 'Each section has a defined time limit to simulate real assessment conditions.',
  },
  {
    icon: Zap,
    title: 'Instant Feedback',
    description: 'Get your section scores immediately after completing each part.',
  },
  {
    icon: Brain,
    title: 'AI Evaluation',
    description: 'Speaking responses are evaluated using AI — evaluation available soon.',
  },
];

const skills = ['Reading', 'Listening', 'Speaking', 'Sentence Building'];

export default function MockTestSection() {
  return (
    <section className="vp-section bg-slate-900">
      <div className="vp-container">
        <div className="relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-slate-800 to-slate-900">
          {/* Decorative background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
          </div>

          <div className="grid grid-cols-1 gap-12 p-8 sm:p-12 lg:grid-cols-2 lg:gap-16">
            {/* Left - Content */}
            <div className="flex flex-col justify-center">
              <span className="vp-eyebrow border-slate-700/80 bg-slate-800/80 text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Full Assessment
              </span>

              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Take a complete mock test
              </h2>

              <p className="mt-4 text-lg leading-relaxed text-slate-400">
                Experience a full-length English communication assessment. Complete all
                four skill sections under timed conditions, just like a real evaluation.
              </p>

              {/* Skills list */}
              <div className="mt-6 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-700/60 px-3 py-1.5 text-sm font-medium text-slate-300"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    {skill}
                  </span>
                ))}
              </div>

              <Link
                to="/mock-test"
                className="vp-btn-primary mt-8 w-fit bg-gradient-to-r from-blue-500 to-indigo-500 shadow-blue-500/25 hover:from-blue-400 hover:to-indigo-400 hover:shadow-blue-400/40"
              >
                Start Mock Test
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right - Features Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-700/60 bg-slate-800/60 p-5 backdrop-blur"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 ring-1 ring-inset ring-blue-500/20">
                      <Icon className="h-5 w-5 text-blue-400" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom note */}
          <div className="border-t border-slate-700/60 px-8 py-4 sm:px-12">
            <p className="text-xs text-slate-500">
              <span className="font-medium text-slate-400">Note:</span> AI-powered
              evaluation for speaking responses is coming soon. Manual scoring is
              available for all other sections.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
