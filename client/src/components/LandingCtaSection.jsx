import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ctaClapperboardImg from '../assets/cta-clapperboard.png';
import ScrollReveal from './ScrollReveal';

export default function LandingCtaSection() {
  const navigate = useNavigate();

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1600px] px-6 pt-8 pb-16 sm:px-10 sm:pt-10 sm:pb-20 lg:px-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Cinematic Visual Composition */}
        <ScrollReveal direction="left" className="flex items-center justify-center lg:col-span-6 lg:justify-start">
          <img
            src={ctaClapperboardImg}
            alt="SetCall clapperboard, film reel, film strip, and director megaphone"
            className="w-full max-w-[640px] select-none object-contain"
          />
        </ScrollReveal>

        {/* Right: Headline, Description, Primary CTA */}
        <ScrollReveal direction="right" delay={120} className="text-center lg:col-span-6 lg:text-left">
          <h2 className="text-[32px] font-bold tracking-tight text-[#141414] sm:text-[48px] xl:text-[54px] sm:leading-[1.08]">
            Your next production
            <br />
            starts here.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600 sm:text-[17px] lg:mx-0">
            Plan, organize, and run your shoots with SetCall — from
            pre-production to the final call.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => navigate('/welcome')}
              className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#141414] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(20,20,20,0.16)] transition-all hover:bg-[#262626] active:scale-[0.98]"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
