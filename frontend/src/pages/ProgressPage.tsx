import { TrendingUp } from 'lucide-react';

export default function ProgressPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <main className="vp-container py-16">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your Progress
          </h1>
          <p className="mt-3 text-lg text-slate-600">
            Track your scores and improvements across all skill areas.
          </p>

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
              <TrendingUp className="h-7 w-7 text-emerald-600" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-slate-900">
              Start practicing to see your progress
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Your scores and improvement trends will appear here once you
              complete practice sessions. Practice data is stored locally on
              your device.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
