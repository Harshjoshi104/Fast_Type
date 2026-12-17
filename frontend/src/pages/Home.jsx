import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTypingTest from '../hooks/useTypingTest';
import { configFromSearchParams, searchParamsFromConfig } from '../utils/queryParams';
import { getErrorMessage } from '../services/api';
import { saveResult } from '../services/testService';
import ConfigBar from '../components/typing/ConfigBar';
import TypingArea from '../components/typing/TypingArea';
import LiveStats from '../components/typing/LiveStats';
import ResultsPanel from '../components/typing/ResultsPanel';

/**
 * Main typing test page. The configuration is restored from the URL and
 * written back to it, so a test setup can be shared as a link.
 */
export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [config, setConfig] = useState(() => configFromSearchParams(searchParams));
  const { user } = useAuth();
  const { state, liveStats, handleInput, restart, remainingSeconds } = useTypingTest(config);

  const [saveState, setSaveState] = useState('idle');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (state.status === 'finished') {
      setSaveState('idle');
      setSaveError('');
    }
  }, [state.status]);

  const updateConfig = useCallback(
    (patch) => {
      const next = { ...config, ...patch };
      setConfig(next);
      setSearchParams(searchParamsFromConfig(next), { replace: true });
      setSaveState('idle');
      setSaveError('');
    },
    [config, setSearchParams]
  );

  const handleSave = async () => {
    if (!state.result || saveState === 'saving' || saveState === 'saved') return;
    setSaveState('saving');
    setSaveError('');

    const result = state.result;
    const payload = {
      mode: result.config.mode,
      practiceMode: result.config.practiceMode,
      difficulty: result.config.difficulty,
      duration:
        result.config.mode === 'time' ? result.config.duration : Math.round(result.elapsedSeconds),
      targetWords: result.targetWords,
      wpm: result.wpm,
      rawWpm: result.rawWpm,
      accuracy: result.accuracy,
      correctCharacters: result.correctCharacters,
      incorrectCharacters: result.incorrectCharacters,
      totalKeystrokeErrors: result.totalKeystrokeErrors,
      totalCharacters: result.totalCharacters,
      consistency: result.consistency,
    };

    try {
      await saveResult(payload);
      setSaveState('saved');
    } catch (error) {
      setSaveState('error');
      setSaveError(getErrorMessage(error, 'The result could not be saved.'));
    }
  };

  return (
    <div className="ft-home container-xl">
      <header className="ft-hero">
        <p className="ft-eyebrow">typing practice · no sign-up needed</p>
        <h1 className="ft-hero-title">Think. Type. Improve.</h1>
        <p className="ft-hero-text">
          A minimal typing test for words, paragraphs and numbers. Pick a setup and start
          typing — the timer starts with your first key.
        </p>
      </header>

      <ConfigBar config={config} onChange={updateConfig} />

      <div className="ft-test-shell">
        <TypingArea state={state} onInput={handleInput} onRestart={restart} />
        <LiveStats state={state} liveStats={liveStats} remainingSeconds={remainingSeconds} />
      </div>

      {state.status === 'finished' && (
        <ResultsPanel
          result={state.result}
          canSave={Boolean(user)}
          saveState={saveState}
          saveError={saveError}
          onSave={handleSave}
          onRestart={restart}
        />
      )}

      <section className="ft-home-notes" aria-label="Practice notes">
        <div className="ft-note">
          <span className="ft-note-index">01</span>
          <h2>Accuracy first</h2>
          <p>Slow down until mistakes are rare. Speed follows clean movement.</p>
        </div>
        <div className="ft-note">
          <span className="ft-note-index">02</span>
          <h2>Short sessions</h2>
          <p>Two or three focused tests a day beat one long, tired session.</p>
        </div>
        <div className="ft-note">
          <span className="ft-note-index">03</span>
          <h2>Track progress</h2>
          <p>Create a free account to save results and watch your WPM trend.</p>
        </div>
      </section>
    </div>
  );
}
