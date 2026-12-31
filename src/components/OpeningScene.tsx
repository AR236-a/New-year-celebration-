import { useEffect, useState } from 'react';
import {
  getLetterDelayMs,
  OPENING_DURATION_MS,
  RECIPIENT_LETTERS,
} from '../utils/experience';
import { celestialSound } from '../utils/sound';

interface OpeningSceneProps {
  onComplete: () => void;
}

export function OpeningScene({ onComplete }: OpeningSceneProps) {
  const [isNewYearDate, setIsNewYearDate] = useState(false);

  useEffect(() => {
    celestialSound.playOpeningSparkle();
    const dateTimer = window.setTimeout(() => {
      setIsNewYearDate(true);
      celestialSound.playChime(783.99, 0.04, 1.4);
    }, 1800);
    const timer = window.setTimeout(() => {
      onComplete();
    }, Math.max(3000, OPENING_DURATION_MS - 700));
    return () => {
      window.clearTimeout(dateTimer);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <section
      aria-label="Opening tribute for Aditi"
      className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
    >
      {/* Subtle celestial framing lines with smooth Dec 31 2026 -> Jan 1 2027 transition */}
      <div
        className="animate-soft-fade-up mb-8 flex items-center gap-4 text-xs tracking-[0.26em] uppercase"
        style={{ animationDelay: '0.25s' }}
      >
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E8C675]/60 sm:w-14" />
        <div
          className="relative h-5 w-48 sm:w-56 overflow-hidden flex items-center justify-center"
          aria-live="polite"
        >
          <span
            data-testid="opening-date-old"
            className={`absolute inset-0 flex items-center justify-center whitespace-nowrap text-[#D8C5A0]/80 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isNewYearDate
                ? '-translate-y-4 opacity-0'
                : 'translate-y-0 opacity-100'
            }`}
          >
            December 31 · 2026
          </span>
          <span
            data-testid="opening-date-new"
            className={`absolute inset-0 flex items-center justify-center whitespace-nowrap text-[#F5DC9B] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isNewYearDate
                ? 'translate-y-0 opacity-100'
                : 'translate-y-4 opacity-0'
            }`}
            style={{
              textShadow: isNewYearDate
                ? '0 0 18px rgba(240, 212, 141, 0.55)'
                : 'none',
            }}
          >
            January 1 · 2027
          </span>
        </div>
        <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E8C675]/60 sm:w-14" />
      </div>

      {/* ADITI letter by letter golden reveal */}
      <h1
        className="font-display flex items-center justify-center gap-3 sm:gap-5 md:gap-7 select-none"
        aria-label="Aditi"
      >
        {RECIPIENT_LETTERS.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className="animate-letter-emerge inline-block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-medium tracking-[0.06em] text-[#F7E09E]"
            style={{
              animationDelay: `${getLetterDelayMs(index)}ms`,
              textShadow:
                '0 0 26px rgba(240, 212, 141, 0.62), 0 0 58px rgba(212, 166, 74, 0.34), 0 4px 18px rgba(0, 0, 0, 0.48)',
            }}
          >
            {letter}
          </span>
        ))}
      </h1>

      {/* Subtle hairline divider */}
      <div
        className="animate-soft-fade-up mt-7 h-px w-28 sm:w-44 bg-gradient-to-r from-transparent via-[#E8C675]/70 to-transparent"
        style={{ animationDelay: '3.2s' }}
      />

      {/* Poetic quiet subtitle */}
      <p
        className="animate-soft-fade-up font-editorial italic mt-6 text-lg sm:text-2xl text-[#E9DFCE]/90 tracking-[0.02em]"
        style={{ animationDelay: '3.45s' }}
      >
        A New Year surprise, written in starlight
      </p>

      {/* Quiet skip affordance */}
      <button
        type="button"
        onClick={onComplete}
        className="animate-soft-fade-up fixed bottom-7 right-6 sm:bottom-9 sm:right-9 min-h-[44px] px-4 py-2 text-xs tracking-[0.18em] uppercase text-[#D8C5A0]/65 hover:text-[#FFF4D6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8C675]/70 rounded-full whitespace-nowrap"
        style={{ animationDelay: '1.2s' }}
      >
        Skip intro
      </button>
    </section>
  );
}
