export type SceneId =
  | 'opening'
  | 'envelope'
  | 'letter'
  | 'countdown'
  | 'finale';

export const RECIPIENT_NAME = 'ADITI';
export const RECIPIENT_LETTERS = RECIPIENT_NAME.split('');

export const OPENING_DURATION_MS = 5200;
export const LETTER_REVEAL_DELAY_MS = 1350;
export const LETTER_STAGGER_MS = 380;
export const COUNTDOWN_START = 3;
export const COUNTDOWN_STEP_MS = 980;

export const SECRET_BUTTON_LABEL = 'A little something I never said';
export const SECRET_MESSAGE =
  'Some people become beautiful memories without even trying. I hope 2027 gives you a thousand reasons to smile. You deserve all the happiness in the world, Aditi.';

export const FINALE_MESSAGE =
  'May your 2027 be as beautiful as your smile, Aditi.';

export const GREETING_SENTENCES: readonly string[] = [
  'Dear Aditi,',
  'As the final moments of 2026 slip quietly into the night sky, I wanted to pause and send a little light your way.',
  'There are people who move through a year and make ordinary days feel noticeably brighter just by being themselves.',
  'Thank you for the effortless warmth, the quiet laughter, and the calm grace you bring wherever you go.',
  'May 2027 bring you gentle mornings, bright adventures, and the courage to chase everything that quietly excites you.',
  'May the coming year be kinder, lighter, and full of moments that linger long after they pass.',
  'Here is to new chapters, unexpected joys, and a truly unforgettable 2027.',
  'Happy New Year, Aditi.',
];

export interface LetterProgress {
  completedSentences: number;
  activeChars: number;
  isComplete: boolean;
}

export function getInitialScene(search: string): SceneId {
  const params = new URLSearchParams(search);
  const autostart = params.get('autostart');
  if (autostart === '1' || autostart === 'true') {
    return 'envelope';
  }
  const requested = params.get('scene');
  if (
    requested === 'opening' ||
    requested === 'envelope' ||
    requested === 'letter' ||
    requested === 'countdown' ||
    requested === 'finale'
  ) {
    return requested;
  }
  return 'opening';
}

export function getNextScene(current: SceneId): SceneId {
  switch (current) {
    case 'opening':
      return 'envelope';
    case 'envelope':
      return 'letter';
    case 'letter':
      return 'countdown';
    case 'countdown':
      return 'finale';
    case 'finale':
      return 'opening';
  }
}

export function getLetterDelayMs(index: number): number {
  return LETTER_REVEAL_DELAY_MS + Math.max(0, index) * LETTER_STAGGER_MS;
}

export function advanceLetterProgress(
  current: LetterProgress,
  sentences: readonly string[] = GREETING_SENTENCES
): LetterProgress {
  if (current.isComplete || current.completedSentences >= sentences.length) {
    return {
      completedSentences: sentences.length,
      activeChars: 0,
      isComplete: true,
    };
  }

  const activeSentence = sentences[current.completedSentences];
  if (current.activeChars + 1 < activeSentence.length) {
    return {
      completedSentences: current.completedSentences,
      activeChars: current.activeChars + 1,
      isComplete: false,
    };
  }

  const nextCompleted = current.completedSentences + 1;
  return {
    completedSentences: nextCompleted,
    activeChars: 0,
    isComplete: nextCompleted >= sentences.length,
  };
}

export function revealAllSentences(
  sentences: readonly string[] = GREETING_SENTENCES
): LetterProgress {
  return {
    completedSentences: sentences.length,
    activeChars: 0,
    isComplete: true,
  };
}

export function computeTypingDelayMs(char: string, isSentenceEnd: boolean): number {
  if (isSentenceEnd) {
    return 620;
  }
  if (char === ',' || char === ';') {
    return 180;
  }
  if (char === '.' || char === '!' || char === '?') {
    return 320;
  }
  return 26;
}
