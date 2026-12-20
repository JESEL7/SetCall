import { Check } from 'lucide-react';
import { ClapperboardIcon, GroupIcon } from './Icons';
import ScrollReveal from './ScrollReveal';
import directorChairImg from '../assets/team-director-chair.png';
import crewBadgeImg from '../assets/team-crew-badge.png';

const TEAM_CARDS = [
  {
    icon: ClapperboardIcon,
    title: 'Production Managers',
    description: 'Plan, schedule, and manage the entire production in one place.',
    points: [
      'Create and organize productions',
      'Plan shoot days and scenes',
      'Manage cast and crew details',
      'Generate and share call sheets',
    ],
    image: directorChairImg,
    imageAlt: 'Director chair and megaphone',
  },
  {
    icon: GroupIcon,
    title: 'Cast & Crew',
    description: 'Stay informed, get schedule updates, and be prepared for the shoot.',
    points: [
      'View your call sheet and schedule',
      'Access scene and call time details',
      'Get real-time updates from the team',
      'Stay in sync throughout the shoot',
    ],
    image: crewBadgeImg,
    imageAlt: 'Film crew identification badge with lanyard',
  },
];

export default function LandingTeamSection() {
  return (
    <section
      id="for-your-team"
      className="relative z-10 mx-auto w-full max-w-[1600px] scroll-mt-20 px-6 pt-8 pb-14 sm:px-10 sm:pt-10 sm:pb-16 lg:px-16"
    >
      {/* Centered Section Heading */}
      <ScrollReveal className="mx-auto max-w-3xl text-center">
        <div className="flex items-center justify-center gap-3.5">
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#141414] uppercase sm:text-xs">
            BUILT FOR EVERYONE ON SET
          </span>
          <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
        </div>

        <h2 className="mt-4 text-[28px] font-bold tracking-tight text-[#141414] sm:text-[40px] sm:leading-tight">
          A single platform for your entire production team.
        </h2>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Designed to keep production managers, cast, and crew aligned
          throughout the shoot.
        </p>
      </ScrollReveal>

      {/* Two Large Equally Sized Cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        {TEAM_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <ScrollReveal key={card.title} delay={idx * 140}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(15,23,42,0.08)] sm:p-8">
                {/* Card Header */}
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[20px] font-bold tracking-tight text-[#141414]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </div>
                </div>

                {/* Checklist + Cinematic Visual */}
                <div className="mt-7 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                  <ul className="space-y-3.5">
                    {card.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-3 text-[14px] text-slate-700"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#141414] text-white">
                          <Check className="h-3 w-3 stroke-[2.75]" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-44 shrink-0 self-center select-none object-contain sm:w-48 sm:self-end lg:w-52 xl:w-56"
                  />
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
