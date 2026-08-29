import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Play, Mic, BarChart3 } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden vp-bg-mesh">
      <div className="vp-container relative grid grid-cols-1 gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:py-32">
        {/* Left Content */}
        <div className="flex flex-col justify-center">
          <span className="vp-eyebrow w-fit">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Personal Practice Platform
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Master English{' '}
            <span className="vp-text-gradient">communication</span>
            <br className="hidden sm:block" /> with confidence.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Practice reading, listening, speaking, and sentence building
            through structured assessments designed to mirror real-world
            English evaluation — at your own pace, for free.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/practice" className="vp-btn-primary">
              Start Practice
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/mock-test" className="vp-btn-secondary">
              <Play className="h-4 w-4" />
              Take Mock Test
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              No signup required
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Free forever
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Browser-based
            </div>
          </div>
        </div>

        {/* Right - Abstract Assessment UI */}
        <div className="relative flex items-center justify-center lg:justify-end">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}

function HeroIllustration() {
  return (
    <div className="relative w-full max-w-md">
      {/* Main assessment card */}
      <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Live Assessment
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Speaking · Section 3 of 4
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
            <Mic className="h-5 w-5 text-blue-600" />
          </div>
        </div>

        {/* Waveform */}
        <div className="mt-6 flex h-16 items-center justify-center gap-1">
          {[12, 24, 40, 32, 52, 28, 18, 44, 36, 24, 56, 30, 20, 42, 28, 16, 34, 22, 48, 30, 14].map(
            (h, i) => (
              <div
                key={i}
                className="w-1 rounded-full bg-gradient-to-t from-blue-500 to-indigo-500"
                style={{
                  height: `${h}px`,
                  opacity: 0.4 + (i % 4) * 0.15,
                }}
              />
            )
          )}
        </div>

        {/* Prompt */}
        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Prompt
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
            "Describe a challenge you overcame and what you learned from it."
          </p>
        </div>

        {/* Progress dots */}
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-blue-600" />
            <div className="h-2 w-2 rounded-full bg-blue-600" />
            <div className="h-2 w-2 rounded-full bg-blue-600" />
            <div className="h-2 w-6 rounded-full bg-slate-200" />
          </div>
          <span className="text-xs font-semibold text-slate-500">
            00:42 / 01:00
          </span>
        </div>
      </div>

      {/* Floating Score Card */}
      <div className="absolute -left-6 top-12 hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 sm:block">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Overall</p>
            <p className="text-lg font-bold text-slate-900">78 / 100</p>
          </div>
        </div>
      </div>

      {/* Floating Skill Card */}
      <div className="absolute -right-4 bottom-8 hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 sm:block">
        <p className="text-xs font-medium text-slate-500">Fluency</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" />
          </div>
          <span className="text-xs font-semibold text-slate-700">80%</span>
        </div>
      </div>

      {/* Decorative blurs */}
      <div className="absolute -right-12 -top-12 -z-10 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 -z-10 h-40 w-40 rounded-full bg-indigo-400/20 blur-3xl" />
    </div>
  );
}
