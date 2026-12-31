import { RotateCcw, Sparkles } from 'lucide-react';
import { FINALE_MESSAGE } from '../utils/experience';

interface FinaleSceneProps {
  onReplay: () => void;
  onReadLetter: () => void;
  onLaunchSalvo: () => void;
}

export function FinaleScene({
  onReplay,
  onReadLetter,
  onLaunchSalvo,
}: FinaleSceneProps) {
  return (
    <section
      aria-label="New Year 2027 golden fireworks finale"
      className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-end px-6 pb-16 sm:pb-20 pt-24 text-center"
    >
      {/* Soft radial readability scrim behind final wish */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56vh] bg-gradient-to-t from-[#04060F]/88 via-[#04060F]/46 to-transparent"
      />

      <div className="relative z-10 flex max-w-3xl flex-col items-center animate-soft-fade-up">
        {/* Regal 2027 crest */}
        <div className="mb-3 flex items-center gap-4 text-xs tracking-[0.28em] uppercase text-[#F0D48D]/85">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E8C675]/65 sm:w-12" />
          <span>Happy New Year</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E8C675]/65 sm:w-12" />
        </div>

        <p className="font-display gold-text-shimmer text-6xl sm:text-8xl md:text-[7rem] font-medium leading-none tracking-[0.08em] tabular-nums drop-shadow-[0_0_40px_rgba(232,198,117,0.36)]">
          2027
        </p>

        {/* Exact required closing message */}
        <h1
          className="font-editorial italic mt-6 sm:mt-7 text-2xl sm:text-4xl md:text-[2.6rem] leading-[1.3] text-[#FFF4D6] drop-shadow-[0_2px_22px_rgba(0,0,0,0.65)]"
          style={{ textWrap: 'balance' }}
        >
          {FINALE_MESSAGE}
        </h1>

        <p
          className="mt-4 text-sm sm:text-base text-[#D8CBB4]/85 max-w-lg"
          style={{ textWrap: 'balance' }}
        >
          Tap anywhere in the sky for another golden burst.
        </p>

        {/* Primary and secondary actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onReplay}
            className="gold-btn-glow inline-flex items-center gap-2.5 min-h-[46px] px-7 py-3 rounded-full font-display text-xs font-semibold tracking-[0.18em] uppercase text-[#1A1205] bg-gradient-to-r from-[#E6C36A] via-[#F7E2A4] to-[#DCAA4B] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4D6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060F] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay Experience</span>
          </button>

          <button
            type="button"
            onClick={onLaunchSalvo}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full border border-[#E8C675]/45 bg-[#090E1F]/65 backdrop-blur-md text-xs font-medium tracking-[0.16em] uppercase text-[#F4D891] transition-all duration-200 hover:bg-[#E8C675]/15 hover:border-[#F5DC9B]/75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C675]/70 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Launch Burst</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onReadLetter}
          className="mt-5 min-h-[40px] px-4 py-1.5 text-xs tracking-[0.18em] uppercase text-[#D8C5A0]/70 hover:text-[#FFF4D6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8C675]/70 rounded-full whitespace-nowrap"
        >
          Read the letter again
        </button>
      </div>
    </section>
  );
}
