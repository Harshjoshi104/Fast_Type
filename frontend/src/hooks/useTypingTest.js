import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { buildTestText } from '../data/practiceContent';
import { createInitialState, typingReducer } from '../reducers/typingReducer';
import { calculateStats } from '../utils/calculations';

/**
 * Owns the typing engine: reducer state, the ticking timer, input handling
 * and derived live statistics.
 */
export default function useTypingTest(config) {
  const [state, dispatch] = useReducer(
    typingReducer,
    config,
    (initialConfig) => createInitialState(initialConfig, buildTestText(initialConfig))
  );

  const configKey = JSON.stringify(config);

  // A configuration change replaces the text and fully resets the test.
  useEffect(() => {
    dispatch({ type: 'CONFIGURE', config, text: buildTestText(config) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  // One interval while running. State is time-stamped, so throttled tabs
  // cannot drift or corrupt the test.
  useEffect(() => {
    if (state.status !== 'running') return undefined;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK', now: Date.now() });
    }, 200);
    return () => clearInterval(interval);
  }, [state.status]);

  const handleInput = useCallback(
    (nextValue) => {
      const now = Date.now();
      if (nextValue.length > state.typed.length) {
        const added = nextValue.slice(state.typed.length);
        Array.from(added).forEach((char) => dispatch({ type: 'TYPE', char, now }));
      } else if (nextValue.length < state.typed.length) {
        dispatch({ type: 'BACKSPACE', count: state.typed.length - nextValue.length });
      }
    },
    [state.typed.length]
  );

  const restart = useCallback(() => {
    dispatch({ type: 'CONFIGURE', config: state.config, text: buildTestText(state.config) });
  }, [state.config]);

  const liveStats = useMemo(
    () =>
      calculateStats({
        typed: state.typed,
        target: state.text,
        elapsedMs: state.elapsedMs,
        errorEvents: state.errorEvents,
        samples: state.samples,
      }),
    [state.typed, state.text, state.elapsedMs, state.errorEvents, state.samples]
  );

  const remainingSeconds = useMemo(() => {
    if (state.config.mode !== 'time') return null;
    return Math.max(0, Math.ceil((state.config.duration * 1000 - state.elapsedMs) / 1000));
  }, [state.config.mode, state.config.duration, state.elapsedMs]);

  const progress = useMemo(() => {
    if (state.config.mode === 'words') return state.typed.length;
    return state.typed.length;
  }, [state.config.mode, state.typed.length]);

  return { state, liveStats, handleInput, restart, remainingSeconds, progress };
}
