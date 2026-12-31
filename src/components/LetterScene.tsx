import { useEffect, useState } from 'react';
import {
  advanceLetterProgress,
  computeTypingDelayMs,
  GREETING_SENTENCES,
  type LetterProgress,
  revealAllSentences,
  SECRET_BUTTON_LABEL,
  SECRET_MESSAGE,
} from '../utils/experience';
import { celestialSound } from '../utils/sound';

interface LetterSceneProps {
  onContinue: () => void;
}

export function LetterScene({ onContinue }: LetterSceneProps) {
  const [progress, setProgress] = useState<LetterProgress>({
    completedSentences: 0,
    activeChars: 0,
    isComplete: false,
  });
  const [secretRevealed, setSecretRevealed] = useState(false);

  useEffect(() => {
    if (progress.isComplete) return;

    const currentSentence = GREETING_SENTENCES[progress.completedSentences];
    const currentChar = currentSentence[progress.activeChars] ?? '';
    const isSentenceEnd = progress.activeChars + 1 >= currentSentence.length;
    const delay = computeTypingDelayMs(currentChar, isSentenceEnd);

    const timer = window.setTimeout(() => {
      setProgress((prev) => advanceLetterProgress(prev, GREETING_SENTENCES));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [progress]);

  const handleRevealAll = () => {
    setProgress(revealAllSentences(GREETING_SENTENCES));
  };

  const handleToggleSecret = () => {
    setSecretRevealed((prev) => {
      const next = !prev;
      if (next) {
        celestialSound.playChime(698.46, 0.05, 1.8);
        window.setTimeout(() => {
          const panel = document.querySelector('[data-testid="secret-message-panel"]');
          if (panel) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 80);
      }
      return next;
    });
  };

  const activeSentence =
    !progress.isComplete && progress.completedSentences < GREETING_SENTENCES.length
      ? GREETING_SENTENCES[progress.completedSentences].slice(0, progress.activeChars + 1)
      : null;

  return (
    <section
      aria-label="New Year 2027 letter for Aditi"
      className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-8 sm:px-6 md:py-10"
    >
      <article className="velvet-surface relative w-full max-w-[44rem] rounded-2xl border border-[#E8C675]/28 px-6 py-7 sm:px-10 sm:py-9 md:px-12 md:py-10 animate-soft-fade-up">
        {/* Delicate inner corner accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 border-t border-l border-[#E8C675]/38 rounded-tl-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 border-t border-r border-[#E8C675]/38 rounded-tr-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 left-3.5 h-4 w-4 border-b border-l border-[#E8C675]/38 rounded-bl-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 border-b border-r border-[#E8C675]/38 rounded-br-sm"
        />

        {/* Quiet header line */}
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-[#E8C675]/18 pb-3">
          <span className="font-display text-xs tracking-[0.22em] uppercase text-[#E8C675]/85">
            A Note for 2027
          </span>
          <span className="text-xs tracking-[0.14em] text-[#D4C7AE]/70">
            January 1 · 2027
          </span>
        </div>

        {/* Typed sentences */}
        <div
          aria-live="polite"
          className="font-editorial space-y-2.5 sm:space-y-3 text-base sm:text-[1.12rem] leading-[1.58] text-[#F5EFE2] min-h-[210px]"
        >
          {GREETING_SENTENCES.slice(0, progress.completedSentences).map(
            (sentence, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'text-xl sm:text-2xl italic text-[#F4D891]'
                    : index === GREETING_SENTENCES.length - 1
                      ? 'pt-1 text-lg sm:text-xl italic text-[#F4D891]'
                      : 'text-[#F3ECE0]/95'
                }
              >
                {sentence}
              </p>
            )
          )}

          {activeSentence !== null && (
            <p
              className={
                progress.completedSentences === 0
                  ? 'text-xl sm:text-2xl italic text-[#F4D891]'
                  : progress.completedSentences === GREETING_SENTENCES.length - 1
                    ? 'pt-1 text-lg sm:text-xl italic text-[#F4D891]'
                    : 'text-[#F3ECE0]/95'
              }
            >
              {activeSentence}
              <span
                aria-hidden="true"
                className="animate-caret-blink ml-1 inline-block h-[1.05em] w-[1.5px] translate-y-[0.16em] bg-[#E8C675]"
              />
            </p>
          )}
        </div>

        {/* Skip typing control while animating */}
        {!progress.isComplete && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleRevealAll}
              className="min-h-[40px] px-3 py-1.5 text-xs tracking-[0.14em] uppercase text-[#D8C5A0]/70 hover:text-[#FFF4D6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8C675]/70 rounded-full whitespace-nowrap"
            >
              Reveal full letter
            </button>
          </div>
        )}

        {/* Secret message reveal section */}
        <div
          className={`mt-5 border-t border-[#E8C675]/18 pt-5 transition-opacity duration-700 ${
            progress.isComplete ? 'opacity-100' : 'opacity-85'
          }`}
        >
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleToggleSecret}
              aria-expanded={secretRevealed}
              className="min-h-[44px] px-6 py-2 rounded-full border border-[#E8C675]/45 bg-[#E8C675]/[0.07] font-editorial italic text-base sm:text-lg text-[#F4D891] tracking-[0.02em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#E8C675]/[0.16] hover:border-[#F5DC9B]/75 hover:shadow-[0_0_24px_rgba(232,198,117,0.25)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C675]/75 whitespace-nowrap"
            >
              {SECRET_BUTTON_LABEL}
            </button>

            <div
              className="smooth-accordion w-full"
              data-open={secretRevealed ? 'true' : 'false'}
              aria-hidden={!secretRevealed}
            >
              <div className="smooth-accordion-inner">
                <div
                  data-testid="secret-message-panel"
                  className={`mt-4 w-full rounded-xl bg-gradient-to-b from-[#E8C675]/[0.1] to-[#E8C675]/[0.03] px-5 py-4 sm:px-7 sm:py-5 text-center transition-colors duration-500 ${
                    secretRevealed
                      ? 'border border-[#F0D48D]/32'
                      : 'border border-transparent'
                  }`}
                >
                  <p className="font-editorial italic text-base sm:text-[1.1rem] leading-[1.6] text-[#FFF4D6]">
                    {SECRET_MESSAGE}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary CTA to enter countdown & fireworks */}
            <div
              className={`smooth-accordion w-full ${progress.isComplete ? 'mt-3' : ''}`}
              data-open={progress.isComplete ? 'true' : 'false'}
              aria-hidden={!progress.isComplete}
            >
              <div className="smooth-accordion-inner flex justify-center px-6 py-4">
                <button
                  type="button"
                  onClick={onContinue}
                  tabIndex={progress.isComplete ? 0 : -1}
                  className="gold-btn-glow min-h-[46px] px-9 py-2.5 rounded-full font-display text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-[#1A1205] bg-gradient-to-r from-[#E6C36A] via-[#F7E2A4] to-[#DCAA4B] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4D6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060F] whitespace-nowrap"
                >
                  Light Up 2027
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
