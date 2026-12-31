export interface StarPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  warm: boolean;
}

export interface ConstellationNode {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radius: number;
}

export interface ConstellationGraph {
  nodes: ConstellationNode[];
  edges: Array<[number, number]>;
}

export interface GoldDustParticle {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

export interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: number;
  exploded: boolean;
  trail: Array<{ x: number; y: number }>;
  variant: 'chrysanthemum' | 'willow' | 'palm' | 'ring';
}

export interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
  drag: number;
  gravity: number;
  flicker: boolean;
  trail: Array<{ x: number; y: number }>;
}

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function generateStarfield(count = 170, seed = 2027): StarPoint[] {
  const rand = createSeededRandom(seed);
  const stars: StarPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const brightness = rand();
    stars.push({
      x: rand(),
      y: rand(),
      radius: brightness > 0.9 ? 1.8 + rand() * 0.9 : 0.45 + rand() * 1.15,
      baseAlpha: 0.25 + brightness * 0.68,
      twinkleSpeed: 0.6 + rand() * 1.9,
      twinklePhase: rand() * Math.PI * 2,
      warm: rand() > 0.42,
    });
  }
  return stars;
}

export function generateGoldDust(count = 54, seed = 7022): GoldDustParticle[] {
  const rand = createSeededRandom(seed);
  const particles: GoldDustParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.008,
      vy: -0.008 - rand() * 0.016,
      radius: 0.9 + rand() * 2.1,
      alpha: 0.16 + rand() * 0.46,
      phase: rand() * Math.PI * 2,
    });
  }
  return particles;
}

export function buildConstellations(): ConstellationGraph[] {
  // Left celestial arc (Lyra-inspired subtle constellation)
  const leftArc: ConstellationGraph = {
    nodes: [
      { x: 0.1, y: 0.28, radius: 2.3 },
      { x: 0.15, y: 0.21, radius: 1.8 },
      { x: 0.22, y: 0.25, radius: 2.5 },
      { x: 0.26, y: 0.18, radius: 1.7 },
      { x: 0.2, y: 0.36, radius: 1.6 },
      { x: 0.12, y: 0.41, radius: 1.5 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 0],
    ],
  };

  // Right celestial crown (subtle delicate geometry)
  const rightCrown: ConstellationGraph = {
    nodes: [
      { x: 0.74, y: 0.22, radius: 1.8 },
      { x: 0.8, y: 0.16, radius: 2.4 },
      { x: 0.85, y: 0.24, radius: 2.0 },
      { x: 0.91, y: 0.19, radius: 1.7 },
      { x: 0.87, y: 0.34, radius: 1.5 },
      { x: 0.78, y: 0.32, radius: 1.6 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 0],
    ],
  };

  // Upper whisper bridge
  const upperRibbon: ConstellationGraph = {
    nodes: [
      { x: 0.38, y: 0.13, radius: 1.6 },
      { x: 0.46, y: 0.09, radius: 2.1 },
      { x: 0.54, y: 0.11, radius: 1.9 },
      { x: 0.62, y: 0.08, radius: 1.6 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  };

  return [leftArc, rightCrown, upperRibbon];
}

const GOLD_PALETTE = [
  '#FFF6DC',
  '#F9E19E',
  '#F0C764',
  '#E4AF46',
  '#D49732',
  '#FFE9B8',
];

export function spawnFireworkBurst(
  x: number,
  y: number,
  variant: FireworkRocket['variant'] = 'chrysanthemum',
  rand: () => number = Math.random
): FireworkSpark[] {
  const sparks: FireworkSpark[] = [];
  const count =
    variant === 'willow' ? 112 : variant === 'ring' ? 68 : variant === 'palm' ? 84 : 104;

  for (let i = 0; i < count; i += 1) {
    const angle =
      variant === 'ring'
        ? (i / count) * Math.PI * 2
        : (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.2;

    const baseSpeed =
      variant === 'ring'
        ? 3.7 + rand() * 0.35
        : variant === 'willow'
          ? 1.7 + rand() * 3.8
          : variant === 'palm'
            ? 2.6 + rand() * 4.1
            : 2.1 + rand() * 4.5;

    const color = GOLD_PALETTE[Math.floor(rand() * GOLD_PALETTE.length)];

    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * baseSpeed,
      vy: Math.sin(angle) * baseSpeed - (variant === 'palm' ? 0.72 : 0.2),
      alpha: 0.94 + rand() * 0.06,
      decay:
        variant === 'willow'
          ? 0.0068 + rand() * 0.004
          : 0.01 + rand() * 0.0065,
      radius: variant === 'palm' ? 2.0 + rand() * 1.5 : 1.4 + rand() * 1.6,
      color,
      drag: variant === 'willow' ? 0.97 : 0.96,
      gravity: variant === 'willow' ? 0.056 : 0.042,
      flicker: rand() > 0.32,
      trail: [],
    });
  }

  // Soft warm core flash sparks
  for (let i = 0; i < 16; i += 1) {
    const angle = rand() * Math.PI * 2;
    const speed = 0.4 + rand() * 1.4;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.025 + rand() * 0.012,
      radius: 1.9 + rand() * 1.1,
      color: '#FFF9E8',
      drag: 0.93,
      gravity: 0.02,
      flicker: true,
      trail: [],
    });
  }

  return sparks;
}

export function stepFireworkSpark(spark: FireworkSpark, dtScale = 1): void {
  spark.trail.push({ x: spark.x, y: spark.y });
  if (spark.trail.length > 6) {
    spark.trail.shift();
  }
  const dragFactor = Math.pow(spark.drag, dtScale);
  spark.vx *= dragFactor;
  spark.vy = spark.vy * dragFactor + spark.gravity * dtScale;
  spark.x += spark.vx * dtScale;
  spark.y += spark.vy * dtScale;
  spark.alpha -= spark.decay * dtScale;
}

export function createRocket(
  width: number,
  height: number,
  targetX?: number,
  targetY?: number,
  rand: () => number = Math.random
): FireworkRocket {
  const startX = targetX !== undefined ? targetX + (rand() - 0.5) * 40 : width * (0.16 + rand() * 0.68);
  const startY = height + 10;
  const peakY = targetY !== undefined ? Math.min(height * 0.58, Math.max(height * 0.14, targetY)) : height * (0.16 + rand() * 0.3);
  const distanceY = Math.max(80, startY - peakY);
  const variants: FireworkRocket['variant'][] = ['chrysanthemum', 'willow', 'palm', 'ring'];
  const variant = variants[Math.floor(rand() * variants.length)];

  // Kinematic initial speed to climb gently toward peakY under gravity ~0.12
  const vy = -Math.sqrt(2 * 0.12 * distanceY) * (0.94 + rand() * 0.12);
  const dx = targetX !== undefined ? targetX - startX : (rand() - 0.5) * 70;
  const estimatedTime = Math.max(20, Math.abs(vy) / 0.12);

  return {
    x: startX,
    y: startY,
    vx: dx / estimatedTime,
    vy,
    targetY: peakY,
    hue: 40 + rand() * 14,
    exploded: false,
    trail: [],
    variant,
  };
}
