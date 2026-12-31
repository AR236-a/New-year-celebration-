import type { SceneId } from '../utils/experience';

interface AmbientMagicLayerProps {
  scene: SceneId;
}

function GoldenButterfly({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id="wingGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#E8C675" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#B8862D" stopOpacity="0.32" />
        </linearGradient>
      </defs>
      {/* Left Wing */}
      <g className="butterfly-wing-left">
        <path
          d="M31 23C24 10 8 4 6 16C4 25 14 29 31 25Z"
          fill="url(#wingGold)"
          stroke="#FFF4D6"
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        <path
          d="M30 26C19 28 11 35 16 41C21 46 28 38 31 28Z"
          fill="url(#wingGold)"
          stroke="#E8C675"
          strokeOpacity="0.45"
          strokeWidth="0.6"
        />
      </g>
      {/* Right Wing */}
      <g className="butterfly-wing-right">
        <path
          d="M33 23C40 10 56 4 58 16C60 25 50 29 33 25Z"
          fill="url(#wingGold)"
          stroke="#FFF4D6"
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        <path
          d="M34 26C45 28 53 35 48 41C43 46 36 38 33 28Z"
          fill="url(#wingGold)"
          stroke="#E8C675"
          strokeOpacity="0.45"
          strokeWidth="0.6"
        />
      </g>
      {/* Delicate body */}
      <line
        x1="32"
        y1="17"
        x2="32"
        y2="34"
        stroke="#FFF4D6"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

function SubtleGlowingHeart({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M12 20.2C11.7 20.2 11.4 20.1 11.2 19.9C6.8 16 3.5 12.9 3.5 8.9C3.5 6.3 5.5 4.4 8 4.4C9.5 4.4 10.9 5.2 12 6.5C13.1 5.2 14.5 4.4 16 4.4C18.5 4.4 20.5 6.3 20.5 8.9C20.5 12.9 17.2 16 12.8 19.9C12.6 20.1 12.3 20.2 12 20.2Z"
        fill="rgba(244, 206, 180, 0.14)"
        stroke="rgba(244, 214, 168, 0.42)"
        strokeWidth="0.9"
      />
    </svg>
  );
}

const SUBTLE_HEARTS = [
  { left: '9%', bottom: '18%', size: 'w-4 h-4', delay: '0s', duration: '11s' },
  { left: '18%', bottom: '32%', size: 'w-3 h-3', delay: '3.2s', duration: '13s' },
  { left: '84%', bottom: '22%', size: 'w-4 h-4', delay: '1.6s', duration: '12s' },
  { left: '78%', bottom: '38%', size: 'w-3 h-3', delay: '5.4s', duration: '14s' },
  { left: '91%', bottom: '48%', size: 'w-3.5 h-3.5', delay: '7.1s', duration: '11.5s' },
];

export function AmbientMagicLayer({ scene }: AmbientMagicLayerProps) {
  const active = scene === 'envelope' || scene === 'letter' || scene === 'finale';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-10 pointer-events-none overflow-hidden select-none transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <GoldenButterfly
        className="animate-butterfly-a absolute left-[3%] bottom-[22%] w-8 h-6 md:w-10 md:h-8 drop-shadow-[0_0_10px_rgba(240,212,141,0.5)]"
        style={{ animationDelay: '0.5s' }}
      />
      <GoldenButterfly
        className="animate-butterfly-b absolute right-[5%] bottom-[28%] w-7 h-5 md:w-9 md:h-7 drop-shadow-[0_0_10px_rgba(240,212,141,0.48)]"
        style={{ animationDelay: '4.8s' }}
      />
      <GoldenButterfly
        className="animate-butterfly-a absolute left-[12%] bottom-[12%] w-6 h-4 md:w-7 md:h-5 opacity-65 drop-shadow-[0_0_8px_rgba(240,212,141,0.42)]"
        style={{ animationDelay: '8.4s', animationDuration: '19s' }}
      />

      {SUBTLE_HEARTS.map((heart, idx) => (
        <SubtleGlowingHeart
          key={idx}
          className={`animate-subtle-heart absolute ${heart.size} drop-shadow-[0_0_8px_rgba(244,210,175,0.4)]`}
          style={{
            left: heart.left,
            bottom: heart.bottom,
            animationDelay: heart.delay,
            animationDuration: heart.duration,
          }}
        />
      ))}
    </div>
  );
}
