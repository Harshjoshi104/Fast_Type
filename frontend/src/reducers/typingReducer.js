import { calculateStats, round1 } from '../utils/calculations.js';

export const DEFAULT_CONFIG = {
  mode: 'time',
  duration: 30,
  wordCount: 25,
  practiceMode: 'words',
  difficulty: 'medium',
};

export function createInitialState(config = DEFAULT_CONFIG, text = '') {
  return {
    config: { ...DEFAULT_CONFIG, ...config },
    text,
    typed: '',
    status: 'idle', // idle | running | finished
    startedAt: null,
    elapsedMs: 0,
    errorEvents: 0,
    samples: [],
    lastSampleSecond: 0,
    result: null,
  };
}

/** Snapshot the WPM at each whole second so charts and consistency use it. */
function withSample(state, elapsedMs) {
  const second = Math.floor(elapsedMs / 1000);
  if (second <= state.lastSampleSecond || second <= 0) return state;
  const stats = calculateStats({
    typed: state.typed,
    target: state.text,
    elapsedMs: second * 1000,
    errorEvents: state.errorEvents,
  });
  return {
    ...state,
    lastSampleSecond: second,
    samples: [
      ...state.samples,
      { second, wpm: stats.wpm, rawWpm: stats.rawWpm, accuracy: stats.accuracy },
    ],
  };
}

function finish(state, now, forcedElapsedMs) {
  if (state.startedAt === null) return state;
  let elapsed = forcedElapsedMs ?? now - state.startedAt;
  if (!Number.isFinite(elapsed) || elapsed < 0) elapsed = 0;

  const timedTest = state.config.mode === 'time';
  if (timedTest) elapsed = Math.min(elapsed, state.config.duration * 1000);

  const sampled = withSample({ ...state, elapsedMs: elapsed }, elapsed);
  const stats = calculateStats({
    typed: state.typed,
    target: state.text,
    elapsedMs: elapsed,
    errorEvents: state.errorEvents,
    samples: sampled.samples,
  });

  return {
    ...sampled,
    status: 'finished',
    elapsedMs: elapsed,
    result: {
      ...stats,
      samples: sampled.samples,
      targetText: state.text,
      typedText: state.typed,
      config: state.config,
      targetWords:
        state.config.mode === 'words'
          ? state.config.wordCount
          : String(state.text).trim().split(/\s+/).filter(Boolean).length,
    },
  };
}

export function typingReducer(state, action) {
  switch (action.type) {
    case 'CONFIGURE':
      return createInitialState(action.config, action.text);

    case 'TYPE': {
      if (state.status === 'finished') return state;
      if (typeof action.char !== 'string' || action.char.length === 0) return state;
      if (state.typed.length >= state.text.length) return state;

      const now = Number.isFinite(Number(action.now)) ? Number(action.now) : Date.now();
      const expected = state.text[state.typed.length];
      const isCorrect = action.char === expected;
      const startedAt = state.startedAt ?? now;
      const elapsedMs = Math.max(0, now - startedAt);

      const next = {
        ...state,
        typed: state.typed + action.char,
        status: 'running',
        startedAt,
        elapsedMs,
        errorEvents: state.errorEvents + (isCorrect ? 0 : 1),
      };

      if (next.config.mode === 'words' && next.typed.length >= next.text.length) {
        return finish(next, now);
      }
      return next;
    }

    case 'BACKSPACE': {
      if (state.status === 'finished' || state.typed.length === 0) return state;
      const count = Math.max(1, Number(action.count) || 1);
      return { ...state, typed: state.typed.slice(0, Math.max(0, state.typed.length - count)) };
    }

    case 'TICK': {
      if (state.status !== 'running' || state.startedAt === null) return state;
      const now = Number.isFinite(Number(action.now)) ? Number(action.now) : Date.now();
      const rawElapsed = Math.max(0, now - state.startedAt);
      const limitMs = state.config.mode === 'time' ? state.config.duration * 1000 : null;
      const elapsedMs = limitMs ? Math.min(rawElapsed, limitMs) : rawElapsed;

      const next = withSample({ ...state, elapsedMs }, elapsedMs);

      if (limitMs !== null && rawElapsed >= limitMs) return finish(next, now, limitMs);
      return next;
    }

    case 'FINISH':
      if (state.status === 'idle') return state;
      return finish(state, Number.isFinite(Number(action.now)) ? Number(action.now) : Date.now());

    case 'RESET':
      return createInitialState(state.config, action.text ?? state.text);

    default:
      return state;
  }
}

export { round1 };
