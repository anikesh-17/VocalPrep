import { ListChecks, PencilLine, BarChart3 } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: ListChecks,
    title: 'Choose a skill',
    description:
      'Pick a focused practice area — reading, listening, speaking, or sentence building — based on what you want to improve.',
    color: 'from-blue-500 to-indigo-500',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    number: '02',
    icon: PencilLine,
    title: 'Complete the assessment',
    description:
      'Work through timed, structured exercises designed to reflect real English communication tasks.',
    color: 'from-violet-500 to-purple-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
  {
    number: '03',
    icon: BarChart3,
    title: 'Review your performance',
    description:
      'See your scores and feedback, then track your progress over time to see how far you have come.',
    color: 'from-rose-500 to-pink-500',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
  },
];

export default function HowItWorksSection() {
  return (
    <section className="vp-section bg-white">
      <div className="vp-container">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="vp-eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Three simple steps to better English
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            No complicated setup, no hidden fees. Just structured practice that
            fits your schedule.
          </p>
        </div>

        {/* Steps */}
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative">
                {/* Connector line for desktop */}
                {idx < steps.length - 1 && (
                  <div className="absolute left-1/2 top-12 hidden h-0.5 w-full bg-gradient-to-r from-slate-200 via-slate-200 to-transparent md:block" />
                )}

                <div className="relative flex flex-col items-center text-center">
                  {/* Step number / icon */}
                  <div className="relative">
                    <div
                      className={`flex h-24 w-24 items-center justify-center rounded-3xl ${step.iconBg} ring-1 ring-inset ring-slate-200/60`}
                    >
                      <Icon className={`h-10 w-10 ${step.iconColor}`} />
                    </div>
                    <span
                      className={`absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${step.color} text-xs font-bold text-white shadow-lg`}
                    >
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
