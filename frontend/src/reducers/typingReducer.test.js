import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, typingReducer } from './typingReducer.js';

const config = { mode: 'words', duration: 30, wordCount: 10, practiceMode: 'words', difficulty: 'easy' };

function typeChars(state, chars, startTime = 1000) {
  return chars
    .split('')
    .reduce((acc, char, index) => typingReducer(acc, { type: 'TYPE', char, now: startTime + index * 100 }), state);
}

describe('typingReducer', () => {
  test('starts idle and begins on the first character', () => {
    const state = createInitialState(config, 'hi');
    assert.equal(state.status, 'idle');
    assert.equal(state.startedAt, null);

    const running = typingReducer(state, { type: 'TYPE', char: 'h', now: 5000 });
    assert.equal(running.status, 'running');
    assert.equal(running.startedAt, 5000);
    assert.equal(running.typed, 'h');
  });

  test('tracks keystroke errors even after backspace', () => {
    let state = createInitialState(config, 'ab');
    state = typingReducer(state, { type: 'TYPE', char: 'x', now: 1000 });
    state = typingReducer(state, { type: 'BACKSPACE' });
    state = typingReducer(state, { type: 'TYPE', char: 'a', now: 1200 });

    assert.equal(state.typed, 'a');
    assert.equal(state.errorEvents, 1);
  });

  test('backspace does nothing on an empty input', () => {
    const state = createInitialState(config, 'ab');
    assert.equal(typingReducer(state, { type: 'BACKSPACE' }), state);
  });

  test('ignores characters after the target is complete', () => {
    const state = { ...createInitialState(config, 'a'), status: 'finished' };
    assert.equal(typingReducer(state, { type: 'TYPE', char: 'a', now: 2000 }), state);
  });

  test('word tests finish when the last character is typed', () => {
    const state = typeChars(createInitialState(config, 'hi'), 'hi');
    assert.equal(state.status, 'finished');
    assert.ok(state.result);
    // 2 correct characters in 0.1s is high but finite, not Infinity
    assert.ok(Number.isFinite(state.result.wpm));
    assert.equal(state.result.correctCharacters, 2);
    assert.equal(state.result.accuracy, 100);
  });

  test('time tests finish on TICK at the duration boundary', () => {
    const timedConfig = { ...config, mode: 'time', duration: 15 };
    let state = typingReducer(createInitialState(timedConfig, 'abc'), { type: 'TYPE', char: 'a', now: 1000 });
    state = typingReducer(state, { type: 'TICK', now: 16000 });
    assert.equal(state.status, 'finished');
    assert.equal(state.elapsedMs, 15000);
    assert.ok(state.result);
  });

  test('collects one-second samples for charts', () => {
    let state = typingReducer(createInitialState(config, 'abcdef'), { type: 'TYPE', char: 'a', now: 0 });
    state = typingReducer(state, { type: 'TICK', now: 1000 });
    state = typingReducer(state, { type: 'TICK', now: 2000 });
    assert.equal(state.samples.length, 2);
    assert.deepEqual(state.samples.map((sample) => sample.second), [1, 2]);
  });

  test('CONFIGURE resets everything', () => {
    const used = typeChars(createInitialState(config, 'hi'), 'hi');
    const next = typingReducer(used, { type: 'CONFIGURE', config, text: 'new text' });
    assert.equal(next.status, 'idle');
    assert.equal(next.typed, '');
    assert.equal(next.result, null);
    assert.equal(next.text, 'new text');
  });
});
