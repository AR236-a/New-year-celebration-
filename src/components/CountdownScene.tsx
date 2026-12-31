import { useEffect, useState } from 'react';
import { COUNTDOWN_START, COUNTDOWN_STEP_MS } from '../utils/experience';
import { celestialSound } from '../utils/sound';

interface CountdownSceneProps {
  onComplete: () => void;
}

export function CountdownScene({ onComplete }: CountdownSceneProps) {
  const [count, setCount] = useState(COUNTDOWN_START);

  useEffect(() => {
    celestialSound.playCountdownTick(count);
    const timer = window.setTimeout(() => {
      if (count > 1) {
        setCount((prev) => prev - 1);
      } else {
        onComplete();
      }
    }, COUNTDOWN_STEP_MS);

    return () => window.clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <section
      aria-label="New Year countdown"
      aria-live="assertive"
      className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center select-none"
    >
      <p className="mb-10 text-xs tracking-[0.28em] uppercase text-[#D8C5A0]/80">
        Welcoming 2027
      </p>

      <div className="relative flex h-60 w-60 sm:h-72 sm:w-72 items-center justify-center">
        {/* Continuous soft breathing golden halo */}
        <div
          aria-hidden="true"
          className="animate-halo-pulse absolute inset-2 rounded-full border border-[#E8C675]/22 bg-[radial-gradient(circle,rgba(232,198,117,0.1)_0%,transparent_70%)]"
        />

        {/* Expanding golden astrolabe ring */}
        <div
          key={`ring-${count}`}
          aria-hidden="true"
          className="animate-ring-expand absolute inset-0 rounded-full border border-[#E8C675]/65 shadow-[0_0_40px_rgba(232,198,117,0.28)]"
        />

        {/* Delicate inner dashed orbital ring */}
        <div
          aria-hidden="true"
          className="animate-slow-spin absolute inset-5 rounded-full border border-dashed border-[#F0D48D]/30"
        />

        {/* Countdown digit */}
        <span
          key={`digit-${count}`}
          data-testid="countdown-digit"
          className="animate-countdown-pop block font-display text-[7.5rem] sm:text-[9.5rem] font-medium leading-none tabular-nums text-[#F8DF9B]"
          style={{
            textShadow:
              '0 0 28px rgba(240, 212, 141, 0.72), 0 0 60px rgba(212, 166, 74, 0.42), 0 4px 16px rgba(0, 0, 0, 0.5)',
          }}
        >
          {count}
        </span>
      </div>

      <p className="mt-10 font-editorial italic text-lg sm:text-xl text-[#E9DFCE]/85">
        Make a wish before midnight bursts
      </p>
    </section>
  );
}
