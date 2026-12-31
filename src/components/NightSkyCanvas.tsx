import { useEffect, useRef } from 'react';
import {
  buildConstellations,
  createRocket,
  type FireworkRocket,
  type FireworkSpark,
  generateGoldDust,
  generateStarfield,
  spawnFireworkBurst,
  stepFireworkSpark,
} from '../utils/celestial';
import type { SceneId } from '../utils/experience';
import { celestialSound } from '../utils/sound';

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

interface GlowFlash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface NightSkyCanvasProps {
  scene: SceneId;
  replaySignal?: number;
  burstTrigger?: number;
}

export function NightSkyCanvas({
  scene,
  replaySignal = 0,
  burstTrigger = 0,
}: NightSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<SceneId>(scene);
  const rocketsRef = useRef<FireworkRocket[]>([]);
  const sparksRef = useRef<FireworkSpark[]>([]);
  const flashesRef = useRef<GlowFlash[]>([]);
  const shootingRef = useRef<ShootingStar[]>([]);
  const lastAutoLaunchRef = useRef<number>(0);
  const lastShootingRef = useRef<number>(0);
  const constellationAlphaRef = useRef<number>(0.36);
  const countdownGlowRef = useRef<number>(0);
  const trailFadeRef = useRef<number>(1);

  useEffect(() => {
    sceneRef.current = scene;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    if (scene === 'opening') {
      // Immediate cinematic shooting star across the sky near opening start
      shootingRef.current.push({
        x: width * 0.14,
        y: height * 0.16,
        vx: width * 0.0082,
        vy: height * 0.0046,
        life: 0,
        maxLife: 1.0,
        length: Math.min(260, width * 0.22),
      });
      lastShootingRef.current = performance.now();
    }

    if (scene === 'finale') {
      // Grand celebratory opening salvo
      rocketsRef.current = [];
      flashesRef.current = [];
      const offsets = [0.24, 0.5, 0.76];
      offsets.forEach((ratio, idx) => {
        window.setTimeout(() => {
          if (sceneRef.current !== 'finale') return;
          rocketsRef.current.push(
            createRocket(
              width,
              height,
              width * ratio,
              height * (idx === 1 ? 0.24 : 0.3)
            )
          );
        }, idx * 240);
      });
      lastAutoLaunchRef.current = performance.now();
    } else {
      // Let remaining sparks gently fade rather than abruptly vanish
      rocketsRef.current = [];
    }
  }, [scene, replaySignal]);

  useEffect(() => {
    if (burstTrigger === 0 || sceneRef.current !== 'finale') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    for (let i = 0; i < 3; i += 1) {
      rocketsRef.current.push(
        createRocket(
          width,
          height,
          width * (0.2 + i * 0.3 + (Math.random() - 0.5) * 0.08),
          height * (0.2 + Math.random() * 0.16)
        )
      );
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stars = generateStarfield(175, 2027);
    const dust = generateGoldDust(56, 7022);
    const constellations = buildConstellations();

    // Pre-render soft golden glow sprite once for fast compositing
    const makeGlowSprite = (size: number, inner: string, mid: string) => {
      const sprite = document.createElement('canvas');
      sprite.width = size;
      sprite.height = size;
      const sctx = sprite.getContext('2d');
      if (sctx) {
        const half = size / 2;
        const g = sctx.createRadialGradient(half, half, 0, half, half, half);
        g.addColorStop(0, inner);
        g.addColorStop(0.38, mid);
        g.addColorStop(1, 'rgba(232, 198, 117, 0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, size, size);
      }
      return sprite;
    };

    const goldSprite = makeGlowSprite(
      64,
      'rgba(255, 246, 218, 0.95)',
      'rgba(232, 198, 117, 0.38)'
    );
    const flashSprite = makeGlowSprite(
      128,
      'rgba(255, 245, 212, 0.95)',
      'rgba(228, 175, 70, 0.32)'
    );

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let bgCanvas = document.createElement('canvas');

    const buildStaticBg = () => {
      bgCanvas = document.createElement('canvas');
      bgCanvas.width = Math.max(1, width);
      bgCanvas.height = Math.max(1, height);
      const bctx = bgCanvas.getContext('2d');
      if (!bctx) return;

      const grad = bctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#04060F');
      grad.addColorStop(0.55, '#080D1D');
      grad.addColorStop(1, '#121327');
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, width, height);

      const nebula = bctx.createRadialGradient(
        width * 0.5,
        height * 0.92,
        10,
        width * 0.5,
        height * 0.88,
        Math.max(width, height) * 0.62
      );
      nebula.addColorStop(0, 'rgba(218, 174, 86, 0.11)');
      nebula.addColorStop(0.45, 'rgba(130, 98, 42, 0.045)');
      nebula.addColorStop(1, 'rgba(4, 6, 15, 0)');
      bctx.fillStyle = nebula;
      bctx.fillRect(0, 0, width, height);

      const centerGlow = bctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        20,
        width * 0.5,
        height * 0.42,
        Math.min(width, height) * 0.55
      );
      centerGlow.addColorStop(0, 'rgba(148, 168, 224, 0.055)');
      centerGlow.addColorStop(1, 'rgba(4, 6, 15, 0)');
      bctx.fillStyle = centerGlow;
      bctx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStaticBg();
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerDown = (e: PointerEvent) => {
      if (sceneRef.current !== 'finale') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a')) return;
      const x = e.clientX;
      const y = e.clientY;
      const variants: FireworkRocket['variant'][] = [
        'chrysanthemum',
        'willow',
        'palm',
        'ring',
      ];
      const variant = variants[Math.floor(Math.random() * variants.length)];
      sparksRef.current.push(...spawnFireworkBurst(x, y, variant));
      flashesRef.current.push({ x, y, radius: 135, alpha: 0.42 });
      celestialSound.playFireworkBloom();
    };

    window.addEventListener('pointerdown', handlePointerDown);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dtMs = Math.min(48, now - lastTime);
      lastTime = now;
      const dtSec = dtMs / 1000;
      const dtScale = dtMs / 16.667;
      elapsed += dtSec;

      const activeScene = sceneRef.current;

      // Smoothly interpolate sky mood properties so scene transitions melt seamlessly
      const hasSparks = sparksRef.current.length > 0;
      const targetTrailAlpha = activeScene === 'finale' && hasSparks ? 0.32 : hasSparks ? 0.48 : 1;
      trailFadeRef.current += (targetTrailAlpha - trailFadeRef.current) * Math.min(1, dtSec * 3.5);

      ctx.globalAlpha = trailFadeRef.current;
      ctx.drawImage(bgCanvas, 0, 0, width, height);
      ctx.globalAlpha = 1;

      const targetCountdownGlow = activeScene === 'countdown' ? 0.16 : 0;
      countdownGlowRef.current += (targetCountdownGlow - countdownGlowRef.current) * Math.min(1, dtSec * 2.8);
      if (countdownGlowRef.current > 0.005) {
        ctx.globalAlpha = countdownGlowRef.current;
        const size = Math.min(width, height) * 0.92;
        ctx.drawImage(goldSprite, width * 0.5 - size / 2, height * 0.5 - size / 2, size, size);
        ctx.globalAlpha = 1;
      }

      // Twinkling stars
      for (const star of stars) {
        const twinkle = prefersReduced
          ? 0.8
          : 0.52 + 0.48 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle;
        const sx = star.x * width;
        const sy = star.y * height;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.warm ? '#FFF1CC' : '#DEE8FF';
        ctx.beginPath();
        ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.radius > 1.75 && alpha > 0.62) {
          ctx.globalAlpha = alpha * 0.42;
          ctx.strokeStyle = '#FFF4D6';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(sx - star.radius * 3.1, sy);
          ctx.lineTo(sx + star.radius * 3.1, sy);
          ctx.moveTo(sx, sy - star.radius * 3.1);
          ctx.lineTo(sx, sy + star.radius * 3.1);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Magical constellations (smoothly interpolated visibility)
      const targetConstellation =
        activeScene === 'envelope' || activeScene === 'letter'
          ? 0.46
          : activeScene === 'opening'
            ? 0.36
            : 0.22;
      constellationAlphaRef.current +=
        (targetConstellation - constellationAlphaRef.current) * Math.min(1, dtSec * 2.2);
      const constellationVisibility = constellationAlphaRef.current;

      for (let gIdx = 0; gIdx < constellations.length; gIdx += 1) {
        const graph = constellations[gIdx];
        const pulse =
          0.78 + 0.22 * Math.sin(elapsed * 0.75 + gIdx * 1.4);
        const lineAlpha = constellationVisibility * pulse * 0.55;

        ctx.strokeStyle = '#E8C675';
        ctx.globalAlpha = lineAlpha;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        for (const [aIdx, bIdx] of graph.edges) {
          const a = graph.nodes[aIdx];
          const b = graph.nodes[bIdx];
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
        }
        ctx.stroke();

        for (const node of graph.nodes) {
          const nx = node.x * width;
          const ny = node.y * height;
          const haloSize = node.radius * 12;
          ctx.globalAlpha = Math.min(0.85, constellationVisibility * 1.2);
          ctx.drawImage(goldSprite, nx - haloSize / 2, ny - haloSize / 2, haloSize, haloSize);

          ctx.globalAlpha = Math.min(0.95, constellationVisibility * 1.9);
          ctx.fillStyle = '#FFF8E2';
          ctx.beginPath();
          ctx.arc(nx, ny, node.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Drifting glowing golden particles
      for (const p of dust) {
        if (!prefersReduced) {
          if (activeScene === 'countdown') {
            // Gently draw particles inward during countdown
            const dx = 0.5 - p.x;
            const dy = 0.5 - p.y;
            p.x += dx * dtSec * 0.42;
            p.y += dy * dtSec * 0.42;
            if (Math.hypot(dx, dy) < 0.04) {
              p.x = Math.random();
              p.y = Math.random() > 0.5 ? 0.05 : 0.95;
            }
          } else {
            p.x += (p.vx + Math.sin(elapsed * 0.8 + p.phase) * 0.004) * dtSec;
            p.y += p.vy * dtSec;
            if (p.y < -0.02) {
              p.y = 1.02;
              p.x = (p.x + 0.37) % 1;
            }
            if (p.x < -0.02) p.x = 1.02;
            if (p.x > 1.02) p.x = -0.02;
          }
        }

        const px = p.x * width;
        const py = p.y * height;
        const flicker = 0.65 + 0.35 * Math.sin(elapsed * 2.1 + p.phase);
        const alpha = p.alpha * flicker * (activeScene === 'opening' ? 1.3 : 1);
        const spriteSize = p.radius * 9.5;
        ctx.globalAlpha = Math.min(0.95, alpha);
        ctx.drawImage(
          goldSprite,
          px - spriteSize / 2,
          py - spriteSize / 2,
          spriteSize,
          spriteSize
        );
      }
      ctx.globalAlpha = 1;

      // Periodic graceful shooting stars
      const shootingInterval = activeScene === 'opening' ? 2500 : 7500;
      if (!prefersReduced && now - lastShootingRef.current > shootingInterval) {
        lastShootingRef.current = now;
        shootingRef.current.push({
          x: width * (0.08 + Math.random() * 0.55),
          y: height * (0.06 + Math.random() * 0.24),
          vx: width * (0.0072 + Math.random() * 0.0028),
          vy: height * (0.0038 + Math.random() * 0.0018),
          life: 0,
          maxLife: 0.95 + Math.random() * 0.35,
          length: 140 + Math.random() * 110,
        });
      }

      // Render shooting stars
      for (let i = shootingRef.current.length - 1; i >= 0; i -= 1) {
        const s = shootingRef.current[i];
        s.life += dtSec;
        s.x += s.vx * dtScale;
        s.y += s.vy * dtScale;
        const progress = s.life / s.maxLife;
        if (progress >= 1) {
          shootingRef.current.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(progress * Math.PI);
        const speed = Math.hypot(s.vx, s.vy) || 1;
        const tailX = s.x - (s.vx / speed) * s.length;
        const tailY = s.y - (s.vy / speed) * s.length;

        const tailGrad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        tailGrad.addColorStop(0, 'rgba(255, 244, 214, 0)');
        tailGrad.addColorStop(0.7, `rgba(240, 212, 141, ${(alpha * 0.55).toFixed(3)})`);
        tailGrad.addColorStop(1, `rgba(255, 250, 232, ${(alpha * 0.95).toFixed(3)})`);

        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.drawImage(goldSprite, s.x - 16, s.y - 16, 32, 32);
        ctx.globalAlpha = 1;
      }

      // Auto-launch golden fireworks during finale
      if (activeScene === 'finale') {
        const launchGap = prefersReduced ? 2600 : 1250;
        if (now - lastAutoLaunchRef.current > launchGap && rocketsRef.current.length < 4) {
          lastAutoLaunchRef.current = now;
          rocketsRef.current.push(createRocket(width, height));
          if (!prefersReduced && Math.random() > 0.55) {
            rocketsRef.current.push(createRocket(width, height));
          }
        }
      }

      // Update & render rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 6) r.trail.shift();

        r.x += r.vx * dtScale;
        r.y += r.vy * dtScale;
        r.vy += 0.12 * dtScale;

        // Render soft tapered trail
        if (r.trail.length > 1) {
          for (let t = 1; t < r.trail.length; t += 1) {
            const p0 = r.trail[t - 1];
            const p1 = r.trail[t];
            const ratio = t / r.trail.length;
            ctx.strokeStyle = '#FFEAB0';
            ctx.globalAlpha = ratio * 0.55;
            ctx.lineWidth = ratio * 2.1;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        ctx.globalAlpha = 0.85;
        ctx.drawImage(goldSprite, r.x - 10, r.y - 10, 20, 20);
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#FFF9E8';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -0.45 || r.y <= r.targetY) {
          sparksRef.current.push(...spawnFireworkBurst(r.x, r.y, r.variant));
          flashesRef.current.push({ x: r.x, y: r.y, radius: 175, alpha: 0.42 });
          celestialSound.playFireworkBloom();
          rocketsRef.current.splice(i, 1);
        }
      }

      // Render burst flashes
      for (let i = flashesRef.current.length - 1; i >= 0; i -= 1) {
        const f = flashesRef.current[i];
        f.alpha -= 0.018 * dtScale;
        if (f.alpha <= 0) {
          flashesRef.current.splice(i, 1);
          continue;
        }
        const flashSize = f.radius * 2;
        ctx.globalAlpha = Math.max(0, f.alpha);
        ctx.drawImage(
          flashSprite,
          f.x - f.radius,
          f.y - f.radius,
          flashSize,
          flashSize
        );
      }
      ctx.globalAlpha = 1;

      // Update & render sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const sp = sparksRef.current[i];
        stepFireworkSpark(sp, dtScale);
        if (sp.alpha <= 0.015) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        const flickerMult =
          sp.flicker && Math.random() > 0.72 ? 0.55 : 1;
        const alpha = Math.max(0, Math.min(1, sp.alpha * flickerMult));

        if (sp.trail.length > 1) {
          const prev = sp.trail[0];
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = alpha * 0.45;
          ctx.lineWidth = Math.max(0.8, sp.radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="night-sky-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none select-none"
    />
  );
}
