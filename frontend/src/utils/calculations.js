/**
 * Performance calculations for the typing test.
 *
 * C = total characters typed (final input length)
 * K = correctly typed characters
 * E = incorrect characters remaining in the final input
 * T = elapsed time in minutes
 *
 * WPM     = K / (5 * T)
 * Raw WPM = C / (5 * T)
 * Accuracy = K / (K + E) * 100
 *
 * Corrected mistakes are tracked separately as "keystroke errors": every
 * wrong key press counts once, even if the user deletes it later. This is
 * not the same as E, which only counts wrong characters left at the end.
 */

export const round1 = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round(number * 10) / 10;
};

/** Count correct and incorrect characters by comparing typed with target. */
export function characterStats(typed = '', target = '') {
  let correct = 0;
  let incorrect = 0;
  const length = Math.max(typed.length, 0);

  for (let i = 0; i < length; i += 1) {
    if (i < target.length && typed[i] === target[i]) correct += 1;
    else incorrect += 1;
  }

  return { correct, incorrect, total: typed.length };
}

/** WPM from correct characters and elapsed milliseconds. Zero-safe. */
export function calculateWpm(correctCharacters, elapsedMs) {
  if (!Number.isFinite(correctCharacters) || correctCharacters <= 0) return 0;
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60000;
  const wpm = correctCharacters / 5 / minutes;
  return Number.isFinite(wpm) ? round1(wpm) : 0;
}

/** Raw WPM from all characters and elapsed milliseconds. Zero-safe. */
export function calculateRawWpm(totalCharacters, elapsedMs) {
  return calculateWpm(totalCharacters, elapsedMs);
}

/**
 * Consistency is an application-defined metric: the percentage of raw WPM
 * that survives the variation between one-second samples.
 * consistency = clamp(100 * (1 - standardDeviation / mean), 0, 100)
 * A steady typist scores near 100; uneven bursts score lower.
 */
export function calculateConsistency(samples = []) {
  const values = samples
    .map((sample) => (typeof sample === 'number' ? sample : sample.rawWpm))
    .filter((value) => Number.isFinite(value) && value > 0);

  if (values.length < 2) return 0;

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  if (mean <= 0) return 0;

  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  const deviation = Math.sqrt(variance);
  const consistency = 100 * (1 - deviation / mean);
  return round1(Math.min(100, Math.max(0, consistency)));
}

/** Full result object for a finished test. Never returns NaN or Infinity. */
export function calculateStats({ typed = '', target = '', elapsedMs = 0, errorEvents = 0, samples = [] }) {
  const safeElapsed = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const { correct, incorrect, total } = characterStats(typed, target);
  const wpm = calculateWpm(correct, safeElapsed);
  const rawWpm = calculateRawWpm(total, safeElapsed);
  const accuracy = total > 0 ? round1((correct / total) * 100) : 0;

  return {
    wpm,
    rawWpm,
    accuracy,
    correctCharacters: correct,
    incorrectCharacters: incorrect,
    totalCharacters: total,
    totalKeystrokeErrors: Math.max(0, errorEvents),
    elapsedSeconds: round1(safeElapsed / 1000),
    consistency: calculateConsistency(samples),
  };
}
