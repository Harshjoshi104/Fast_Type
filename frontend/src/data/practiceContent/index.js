import words from './words';
import paragraphs from './paragraphs';
import numbers from './numbers';

export const PRACTICE_MODES = [
  { value: 'words', label: 'Words' },
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'numbers', label: 'Numbers' },
];

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export const TEST_MODES = [
  { value: 'time', label: 'Time' },
  { value: 'words', label: 'Words' },
];

export const TIME_OPTIONS = [15, 30, 60, 120];
export const WORD_OPTIONS = [10, 25, 50, 100];

/** Shuffle a copy of an array with the Fisher-Yates algorithm. */
function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Pick `count` tokens, reshuffling the source when it runs out. */
function pickTokens(source, count) {
  const selected = [];
  while (selected.length < count) {
    selected.push(...shuffled(source));
  }
  return selected.slice(0, count);
}

/** Word count that keeps a timed test supplied with enough text. */
export function wordsNeeded(config) {
  if (config.mode === 'words') return config.wordCount;
  return Math.max(50, config.duration * 2);
}

/**
 * Build the target text for a configuration from local content only.
 */
export function buildTestText(config) {
  const count = wordsNeeded(config);
  const difficulty = config.difficulty;

  if (config.practiceMode === 'numbers') {
    return pickTokens(numbers[difficulty], count).join(' ');
  }

  if (config.practiceMode === 'paragraph') {
    const source = paragraphs[difficulty];
    const tokens = [];
    let index = Math.floor(Math.random() * source.length);
    while (tokens.length < count) {
      tokens.push(...source[index].split(' '));
      index = (index + 1) % source.length;
    }
    // Trim to the requested word count so word tests end exactly on target.
    return tokens.slice(0, count).join(' ');
  }

  return pickTokens(words[difficulty], count).join(' ');
}
