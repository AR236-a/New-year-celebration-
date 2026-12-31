import { useState } from 'react';
import { celestialSound } from '../utils/sound';

interface EnvelopeSceneProps {
  onOpen: () => void;
}

export function EnvelopeScene({ onOpen }: EnvelopeSceneProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    celestialSound.playEnvelopeOpen();
    window.setTimeout(() => {
      onOpen();
    }, 680);
  };

  return (
    <section
      aria-label="Golden envelope invitation"
      className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-center px-6 py-12 text-center"
    >
      {/* Subtle kicker */}
      <p className="animate-soft-fade-up mb-4 text-xs tracking-[0.24em] uppercase text-[#D8C5A0]/80">
        For Aditi · New Year 2027
      </p>

      <h2
        className="animate-soft-fade-up font-editorial text-2xl sm:text-3xl md:text-4xl text-[#F5EFE2] font-normal tracking-[0.01em] mb-10 sm:mb-12"
        style={{ animationDelay: '0.15s', textWrap: 'balance' }}
      >
        Something quiet is waiting inside
      </h2>

      {/* Floating Golden Envelope */}
      <div
        className={`relative perspective-1200 ${isOpening ? '' : 'animate-envelope-float'}`}
      >
        {/* Warm aura halo behind envelope */}
        <div
          aria-hidden="true"
          className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(232,198,117,0.22)_0%,rgba(232,198,117,0.06)_48%,transparent_72%)] blur-2xl pointer-events-none"
        />

        <div
          className={`relative w-[300px] h-[196px] sm:w-[376px] sm:h-[244px] rounded-xl transition-transform duration-700 ${
            isOpening ? 'scale-105' : ''
          }`}
        >
          {/* Envelope Back Interior */}
          <div
            className="absolute inset-0 rounded-xl border border-[#E8C675]/45 overflow-hidden"
            style={{
              background:
                'linear-gradient(155deg, #2A2012 0%, #19130A 60%, #110C06 100%)',
              boxShadow:
                '0 28px 72px rgba(0, 0, 0, 0.72), 0 0 42px rgba(232, 198, 117, 0.16)',
            }}
          />

          {/* Sliding Inner Ivory-Gold Letter Card */}
          <div
            className={`absolute left-4 right-4 sm:left-6 sm:right-6 top-5 bottom-4 rounded-lg border border-[#E8C675]/45 flex flex-col items-center justify-center px-5 text-center transition-transform duration-700 ease-out ${
              isOpening ? '-translate-y-24 sm:-translate-y-28 opacity-100' : 'translate-y-1 opacity-95'
            }`}
            style={{
              background:
                'linear-gradient(180deg, #FBF5E8 0%, #F1E3C5 100%)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            }}
          >
            <span className="font-display text-xs tracking-[0.26em] uppercase text-[#8C6823]">
              2027
            </span>
            <span className="mt-1.5 h-px w-10 bg-[#C99A3E]/55" />
            <span className="font-editorial italic text-base sm:text-lg text-[#3B2E18] mt-1.5">
              For Aditi
            </span>
          </div>

          {/* Left & Right Diagonal Pocket Folds */}
          <svg
            viewBox="0 0 380 246"
            className="absolute inset-0 h-full w-full pointer-events-none rounded-xl"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="goldLeftFold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#DFBA68" />
                <stop offset="100%" stopColor="#8F6722" />
              </linearGradient>
              <linearGradient id="goldRightFold" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E6C577" />
                <stop offset="100%" stopColor="#8B6220" />
              </linearGradient>
              <linearGradient id="goldBottomFold" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#F2D791" />
                <stop offset="48%" stopColor="#C99A3E" />
                <stop offset="100%" stopColor="#946B22" />
              </linearGradient>
            </defs>
            <polygon points="0,0 194,132 0,246" fill="url(#goldLeftFold)" opacity="0.96" />
            <polygon points="380,0 186,132 380,246" fill="url(#goldRightFold)" opacity="0.96" />
            <polygon points="0,246 190,118 380,246" fill="url(#goldBottomFold)" />
            <polyline
              points="0,246 190,118 380,246"
              fill="none"
              stroke="rgba(255,246,216,0.48)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Top 3D Envelope Flap */}
          <div
            className="absolute inset-x-0 top-0 h-[58%] origin-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
            style={{
              transform: isOpening ? 'rotateX(172deg)' : 'rotateX(0deg)',
              zIndex: isOpening ? 5 : 20,
            }}
          >
            <svg
              viewBox="0 0 380 144"
              className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.38)]"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="goldTopFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#F5DC9B" />
                  <stop offset="55%" stopColor="#CE9F44" />
                  <stop offset="100%" stopColor="#A67A28" />
                </linearGradient>
              </defs>
              <polygon
                points="0,4 190,142 380,4 380,0 0,0"
                fill="url(#goldTopFlap)"
              />
              <polyline
                points="0,4 190,142 380,4"
                fill="none"
                stroke="rgba(255,248,224,0.68)"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Embossed Golden Wax Seal */}
          <div
            aria-hidden="true"
            className={`absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-30 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#FFF4D6]/65 transition-all duration-500 ${
              isOpening
                ? 'opacity-0 scale-75'
                : 'animate-seal-breathe opacity-100 scale-100'
            }`}
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #FFF2CC 0%, #D9AC4D 45%, #8C631D 100%)',
            }}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#3E2B0A]" fill="currentColor">
              <path d="M12 2L14.2 9.4L21.5 12L14.2 14.6L12 22L9.8 14.6L2.5 12L9.8 9.4L12 2Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Primary glowing button */}
      <div className="mt-12 sm:mt-14 animate-soft-fade-up" style={{ animationDelay: '0.3s' }}>
        <button
          type="button"
          onClick={handleOpenClick}
          disabled={isOpening}
          className="gold-btn-glow min-h-[48px] px-8 sm:px-10 py-3.5 rounded-full font-display text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-[#1A1205] bg-gradient-to-r from-[#E6C36A] via-[#F7E2A4] to-[#DCAA4B] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4D6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060F] whitespace-nowrap"
        >
          {isOpening ? 'Opening...' : 'OPEN YOUR SURPRISE'}
        </button>
      </div>
    </section>
  );
}
