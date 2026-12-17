import { DIFFICULTIES, PRACTICE_MODES, TIME_OPTIONS, WORD_OPTIONS } from '../data/practiceContent';

export const DEFAULT_CONFIG = {
  mode: 'time',
  duration: 30,
  wordCount: 25,
  practiceMode: 'words',
  difficulty: 'medium',
};

const validValues = (list) => list.map((item) => item.value);

/** Read a test configuration from URL query parameters, ignoring bad values. */
export function configFromSearchParams(searchParams) {
  const mode = searchParams.get('mode');
  const duration = Number(searchParams.get('duration'));
  const wordCount = Number(searchParams.get('words') || searchParams.get('wordCount'));
  const practiceMode = searchParams.get('practice');
  const difficulty = searchParams.get('difficulty');

  return {
    mode: ['time', 'words'].includes(mode) ? mode : DEFAULT_CONFIG.mode,
    duration: TIME_OPTIONS.includes(duration) ? duration : DEFAULT_CONFIG.duration,
    wordCount: WORD_OPTIONS.includes(wordCount) ? wordCount : DEFAULT_CONFIG.wordCount,
    practiceMode: validValues(PRACTICE_MODES).includes(practiceMode)
      ? practiceMode
      : DEFAULT_CONFIG.practiceMode,
    difficulty: validValues(DIFFICULTIES).includes(difficulty)
      ? difficulty
      : DEFAULT_CONFIG.difficulty,
  };
}

/** Serialise a configuration into URL query parameters. */
export function searchParamsFromConfig(config) {
  const params = new URLSearchParams();
  params.set('mode', config.mode);
  if (config.mode === 'time') params.set('duration', String(config.duration));
  else params.set('words', String(config.wordCount));
  params.set('practice', config.practiceMode);
  params.set('difficulty', config.difficulty);
  return params;
}
