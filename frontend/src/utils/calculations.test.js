import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateConsistency,
  calculateStats,
  calculateWpm,
  characterStats,
} from './calculations.js';

describe('characterStats', () => {
  test('counts correct and incorrect characters', () => {
    const result = characterStats('helo', 'hello');
    assert.equal(result.correct, 3);
    assert.equal(result.incorrect, 1);
    assert.equal(result.total, 4);
  });

  test('counts characters beyond the target as incorrect', () => {
    const result = characterStats('hello!!', 'hello');
    assert.equal(result.correct, 5);
    assert.equal(result.incorrect, 2);
  });

  test('handles empty input', () => {
    assert.deepEqual(characterStats('', 'abc'), { correct: 0, incorrect: 0, total: 0 });
  });
});

describe('WPM', () => {
  test('250 correct characters in one minute is 50 WPM', () => {
    assert.equal(calculateWpm(250, 60000), 50);
  });

  test('250 correct characters in 30 seconds is 100 WPM', () => {
    assert.equal(calculateWpm(250, 30000), 100);
  });

  test('zero time and zero input cannot produce Infinity or NaN', () => {
    assert.equal(calculateWpm(10, 0), 0);
    assert.equal(calculateWpm(0, 60000), 0);
    assert.equal(calculateWpm(NaN, NaN), 0);
    assert.ok(Number.isFinite(calculateWpm(0, 0)));
  });
});

describe('calculateStats', () => {
  test('computes WPM, raw WPM and accuracy', () => {
    // 4 correct + 1 wrong = 5 characters in 30 seconds
    const stats = calculateStats({
      typed: 'hellp',
      target: 'hello',
      elapsedMs: 30000,
      errorEvents: 2,
    });
    assert.equal(stats.correctCharacters, 4);
    assert.equal(stats.incorrectCharacters, 1);
    assert.equal(stats.totalCharacters, 5);
    assert.equal(stats.wpm, 1.6);
    assert.equal(stats.rawWpm, 2);
    assert.equal(stats.accuracy, 80);
    assert.equal(stats.totalKeystrokeErrors, 2);
    assert.equal(stats.elapsedSeconds, 30);
  });

  test('empty input gives zero values instead of NaN', () => {
    const stats = calculateStats({ typed: '', target: 'abc', elapsedMs: 0 });
    assert.deepEqual(
      {
        wpm: stats.wpm,
        rawWpm: stats.rawWpm,
        accuracy: stats.accuracy,
        consistency: stats.consistency,
      },
      { wpm: 0, rawWpm: 0, accuracy: 0, consistency: 0 }
    );
  });
});

describe('consistency', () => {
  test('identical samples score 100', () => {
    assert.equal(calculateConsistency([{ rawWpm: 60 }, { rawWpm: 60 }, { rawWpm: 60 }]), 100);
  });

  test('uneven samples score lower', () => {
    const value = calculateConsistency([40, 80, 50, 90]);
    assert.ok(value > 0 && value < 100, `expected between 0 and 100, got ${value}`);
  });

  test('fewer than two samples score 0', () => {
    assert.equal(calculateConsistency([]), 0);
    assert.equal(calculateConsistency([{ rawWpm: 55 }]), 0);
  });
});
