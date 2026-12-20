import { Calendar, Layers, Smartphone, Sparkles } from 'lucide-react';
import { GroupIcon } from './Icons';
import ScrollReveal from './ScrollReveal';

function PdfDocIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="6"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

const FEATURES = [
  {
    icon: Layers,
    title: 'Production Management',
    description: 'Manage multiple films and shoot days in one place.',
  },
  {
    icon: Calendar,
    title: 'Shoot Day Scheduling',
    description: 'Plan and organize scenes, call times, and daily schedules.',
  },
  {
    icon: GroupIcon,
    title: 'Cast & Crew Management',
    description: 'Maintain a complete cast and crew roster with roles and details.',
  },
  {
    icon: PdfDocIcon,
    title: 'Call Sheet Export',
    description: 'Generate professional, print-ready call sheets in PDF.',
  },
  {
    icon: Sparkles,
    title: 'SetCall AI',
    description: 'Turn shoot notes into structured call sheets and get quick answers.',
  },
  {
    icon: Smartphone,
    title: 'On-Set Access',
    description: 'Dedicated interfaces for cast and crew to view their schedules anytime.',
  },
];

export default function LandingFeaturesSection() {
  return (
    <section
      id="features"
      className="relative z-10 mx-auto w-full max-w-[1600px] scroll-mt-20 px-6 pt-10 pb-14 sm:px-10 sm:pt-12 sm:pb-16 lg:px-16"
    >
      {/* Centered Section Heading */}
      <ScrollReveal className="mx-auto max-w-2xl text-center">
        <div className="flex items-center justify-center gap-3.5">
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#141414] uppercase sm:text-xs">
            KEY FEATURES
          </span>
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
        </div>

        <h2 className="mt-4 text-[28px] font-bold tracking-tight text-[#141414] sm:text-[40px] sm:leading-tight">
          Everything you need for a smooth shoot.
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          A complete set of tools to plan, manage, and run your film production
          from pre-production to the final call.
        </p>
      </ScrollReveal>

      {/* 6 Feature Cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {FEATURES.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <ScrollReveal key={feat.title} delay={(idx % 3) * 90 + Math.floor(idx / 3) * 70}>
              <div className="flex h-full items-start gap-5 rounded-[24px] border border-slate-200/70 bg-white p-7 shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(15,23,42,0.08)] sm:p-8">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
                  <Icon className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold tracking-tight text-[#141414]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-slate-500">
                    {feat.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
