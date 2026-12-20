import { Calendar, Share } from 'lucide-react';
import { ClapperboardIcon } from './Icons';
import ScrollReveal from './ScrollReveal';

const STEPS = [
  {
    number: '1',
    icon: ClapperboardIcon,
    title: 'Create a Production',
    description: 'Add your film, location, and key details to get started.',
  },
  {
    number: '2',
    icon: Calendar,
    title: 'Plan the Shoot',
    description: 'Set shooting days, add scenes, and manage your cast and crew.',
  },
  {
    number: '3',
    icon: Share,
    title: 'Share the Call Sheet',
    description: 'Generate and share professional call sheets with your team.',
  },
];

export default function LandingHowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative z-10 mx-auto w-full max-w-[1600px] scroll-mt-20 px-6 pt-8 pb-14 sm:px-10 sm:pt-10 sm:pb-16 lg:px-16"
    >
      {/* Centered Section Heading */}
      <ScrollReveal className="mx-auto max-w-3xl text-center">
        <div className="flex items-center justify-center gap-3.5">
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#141414] uppercase sm:text-xs">
            HOW IT WORKS
          </span>
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
        </div>

        <h2 className="mt-4 text-[28px] font-bold tracking-tight text-[#141414] sm:text-[40px] sm:leading-tight">
          Get your production organized in three simple steps.
        </h2>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Set up your film, plan the shoot, and share the call sheet with your
          team — all in one place.
        </p>
      </ScrollReveal>

      {/* Three-Step Cards with Dashed Desktop Connectors */}
      <div className="relative mt-12">
        {/* Subtle dashed horizontal connector behind cards on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-16 left-16 z-0 hidden -translate-y-1/2 border-t-2 border-dashed border-slate-300/80 md:block dark:border-white/20"
        />

        <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-12">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <ScrollReveal key={step.number} delay={idx * 120} direction="scale">
                <div className="relative flex h-full flex-col items-center rounded-[24px] border border-slate-200/70 bg-white px-7 pt-10 pb-9 text-center shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(15,23,42,0.08)] sm:px-8 sm:pt-11 sm:pb-10">
                  {/* Numbered step badge */}
                  <span className="absolute top-5 left-6 flex h-7 w-7 items-center justify-center rounded-full bg-[#141414] text-xs font-bold text-white">
                    {step.number}
                  </span>

                  {/* Icon container */}
                  <div className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
                    <Icon className="h-8 w-8" />
                  </div>

                  <h3 className="mt-5 text-[19px] font-bold tracking-tight text-[#141414]">
                    {step.title}
                  </h3>

                  <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
