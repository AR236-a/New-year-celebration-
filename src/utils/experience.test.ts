import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceLetterProgress,
  computeTypingDelayMs,
  getInitialScene,
  getLetterDelayMs,
  getNextScene,
  GREETING_SENTENCES,
  RECIPIENT_LETTERS,
  revealAllSentences,
  SECRET_BUTTON_LABEL,
  SECRET_MESSAGE,
  FINALE_MESSAGE,
} from './experience';
import {
  buildConstellations,
  createRocket,
  createSeededRandom,
  generateGoldDust,
  generateStarfield,
  spawnFireworkBurst,
  stepFireworkSpark,
} from './celestial';

test('exact required greeting copy and button labels are preserved', () => {
  assert.deepEqual(RECIPIENT_LETTERS, ['A', 'D', 'I', 'T', 'I']);
  assert.equal(SECRET_BUTTON_LABEL, 'A little something I never said');
  assert.equal(
    SECRET_MESSAGE,
    'Some people become beautiful memories without even trying. I hope 2027 gives you a thousand reasons to smile. You deserve all the happiness in the world, Aditi.'
  );
  assert.equal(
    FINALE_MESSAGE,
    'May your 2027 be as beautiful as your smile, Aditi.'
  );
  assert.ok(GREETING_SENTENCES.length >= 6);
});

test('getInitialScene respects ?autostart=1 and valid ?scene params', () => {
  assert.equal(getInitialScene(''), 'opening');
  assert.equal(getInitialScene('?autostart=1'), 'envelope');
  assert.equal(getInitialScene('?autostart=true'), 'envelope');
  assert.equal(getInitialScene('?scene=finale'), 'finale');
  assert.equal(getInitialScene('?scene=unknown'), 'opening');
});

test('scene state machine flows sequentially and replays from finale', () => {
  assert.equal(getNextScene('opening'), 'envelope');
  assert.equal(getNextScene('envelope'), 'letter');
  assert.equal(getNextScene('letter'), 'countdown');
  assert.equal(getNextScene('countdown'), 'finale');
  assert.equal(getNextScene('finale'), 'opening');
});

test('letter reveal delays are strictly increasing and fit inside 5s opening', () => {
  const delays = RECIPIENT_LETTERS.map((_, i) => getLetterDelayMs(i));
  for (let i = 1; i < delays.length; i += 1) {
    assert.ok(delays[i] > delays[i - 1]);
  }
  assert.ok(delays[delays.length - 1] < 4000);
});

test('typewriter progresses character by character across sentences', () => {
  const sample = ['Hi', 'Bye!'];
  let state = { completedSentences: 0, activeChars: 0, isComplete: false };
  state = advanceLetterProgress(state, sample);
  assert.deepEqual(state, { completedSentences: 0, activeChars: 1, isComplete: false });
  state = advanceLetterProgress(state, sample);
  assert.deepEqual(state, { completedSentences: 1, activeChars: 0, isComplete: false });

  state = revealAllSentences(sample);
  assert.deepEqual(state, { completedSentences: 2, activeChars: 0, isComplete: true });
  assert.ok(computeTypingDelayMs('.', true) > computeTypingDelayMs('a', false));
  assert.ok(computeTypingDelayMs(',', false) > computeTypingDelayMs('a', false));
});

test('starfield, gold dust, and constellations are deterministic and bounded', () => {
  const starsA = generateStarfield(80, 2027);
  const starsB = generateStarfield(80, 2027);
  assert.deepEqual(starsA, starsB);
  assert.equal(starsA.length, 80);
  for (const s of starsA) {
    assert.ok(s.x >= 0 && s.x <= 1);
    assert.ok(s.y >= 0 && s.y <= 1);
    assert.ok(s.baseAlpha > 0 && s.baseAlpha <= 1);
  }

  const dust = generateGoldDust(30, 123);
  assert.equal(dust.length, 30);

  const constellations = buildConstellations();
  assert.ok(constellations.length >= 2);
  for (const graph of constellations) {
    for (const [a, b] of graph.edges) {
      assert.ok(a >= 0 && a < graph.nodes.length);
      assert.ok(b >= 0 && b < graph.nodes.length);
    }
  }
});

test('firework rocket creation, burst spawning, and spark physics work cleanly', () => {
  const rand = createSeededRandom(42);
  const rocket = createRocket(1440, 900, 720, 260, rand);
  assert.equal(rocket.exploded, false);
  assert.ok(rocket.vy < 0);

  const sparks = spawnFireworkBurst(720, 260, 'chrysanthemum', rand);
  assert.ok(sparks.length >= 80);

  const sample = sparks[0];
  const initialAlpha = sample.alpha;
  const initialY = sample.y;
  stepFireworkSpark(sample, 1);
  assert.ok(sample.alpha < initialAlpha);
  assert.ok(sample.trail.length === 1);
  assert.notEqual(sample.y, initialY);
});
