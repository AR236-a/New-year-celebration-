/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AmbientMagicLayer } from './components/AmbientMagicLayer';
import { CountdownScene } from './components/CountdownScene';
import { EnvelopeScene } from './components/EnvelopeScene';
import { FinaleScene } from './components/FinaleScene';
import { LetterScene } from './components/LetterScene';
import { NightSkyCanvas } from './components/NightSkyCanvas';
import { OpeningScene } from './components/OpeningScene';
import { getInitialScene, type SceneId } from './utils/experience';
import { celestialSound } from './utils/sound';

const EXIT_TRANSITION_MS = 680;

export default function App() {
  const [scene, setScene] = useState<SceneId>(() =>
    typeof window !== 'undefined' ? getInitialScene(window.location.search) : 'opening'
  );
  const [isTransitioningOut, setIsTransitioningOut] = useState(false);
  const [replaySignal, setReplaySignal] = useState(0);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.scene = scene;
  }, [scene]);

  useEffect(() => {
    // Attempt immediate autoplay and transparently unlock on first user interaction
    celestialSound.tryAutoUnlock();
    const unlock = () => {
      celestialSound.tryAutoUnlock();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const transitionToScene = useCallback(
    (next: SceneId, options?: { replay?: boolean; delayMs?: number }) => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }

      const delayMs = options?.delayMs ?? EXIT_TRANSITION_MS;
      setIsTransitioningOut(true);

      transitionTimerRef.current = window.setTimeout(() => {
        if (options?.replay) {
          setReplaySignal((prev) => prev + 1);
        }
        setScene(next);
        setIsTransitioningOut(false);
        transitionTimerRef.current = null;
      }, delayMs);
    },
    []
  );

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      celestialSound.setEnabled(next);
      return next;
    });
  };

  const handleOpeningComplete = useCallback(() => {
    transitionToScene('envelope', { delayMs: 700 });
  }, [transitionToScene]);

  const handleEnvelopeOpen = useCallback(() => {
    transitionToScene('letter', { delayMs: 620 });
  }, [transitionToScene]);

  const handleStartCountdown = useCallback(() => {
    transitionToScene('countdown', { delayMs: 640 });
  }, [transitionToScene]);

  const handleCountdownComplete = useCallback(() => {
    transitionToScene('finale', { delayMs: 420 });
  }, [transitionToScene]);

  const handleReplay = useCallback(() => {
    transitionToScene('opening', { replay: true, delayMs: 660 });
  }, [transitionToScene]);

  const handleReadLetter = useCallback(() => {
    transitionToScene('letter', { delayMs: 600 });
  }, [transitionToScene]);

  const handleLaunchSalvo = useCallback(() => {
    setBurstTrigger((prev) => prev + 1);
  }, []);

  return (
    <main
      data-scene={scene}
      data-transitioning={isTransitioningOut ? 'true' : 'false'}
      className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#04060F] text-[#F5EFE2]"
    >
      {/* Persistent uninterrupted celestial night sky & fireworks canvas */}
      <NightSkyCanvas
        scene={scene}
        replaySignal={replaySignal}
        burstTrigger={burstTrigger}
      />

      {/* Smoothly fading golden butterflies and whisper-soft glowing hearts */}
      <AmbientMagicLayer scene={scene} />

      {/* Discreet corner sound toggle */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
        aria-pressed={soundEnabled}
        className="fixed top-5 right-5 sm:top-7 sm:right-7 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8C675]/28 bg-[#090E1F]/55 backdrop-blur-md text-[#E8C675]/85 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#F5DC9B]/65 hover:text-[#FFF4D6] hover:bg-[#0E152B]/75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C675]/75"
      >
        {soundEnabled ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Smoothly cross-fading active scene container */}
      <div
        className={`scene-layer ${isTransitioningOut ? 'scene-exit' : 'scene-enter'}`}
      >
        {scene === 'opening' && (
          <OpeningScene
            key={`opening-${replaySignal}`}
            onComplete={handleOpeningComplete}
          />
        )}
        {scene === 'envelope' && (
          <EnvelopeScene
            key={`envelope-${replaySignal}`}
            onOpen={handleEnvelopeOpen}
          />
        )}
        {scene === 'letter' && (
          <LetterScene
            key={`letter-${replaySignal}`}
            onContinue={handleStartCountdown}
          />
        )}
        {scene === 'countdown' && (
          <CountdownScene
            key={`countdown-${replaySignal}`}
            onComplete={handleCountdownComplete}
          />
        )}
        {scene === 'finale' && (
          <FinaleScene
            key={`finale-${replaySignal}`}
            onReplay={handleReplay}
            onReadLetter={handleReadLetter}
            onLaunchSalvo={handleLaunchSalvo}
          />
        )}
      </div>
    </main>
  );
}
