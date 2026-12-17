import { Link } from 'react-router-dom';
import LineChart from '../common/LineChart';
import CharacterReview from './CharacterReview';
import { formatDuration } from '../../utils/format';

function Metric({ label, value, suffix }) {
  return (
    <div className="ft-result-metric">
      <span className="ft-result-metric-label">{label}</span>
      <span className="ft-result-metric-value">
        {value}
        {suffix && <span className="ft-result-metric-suffix">{suffix}</span>}
      </span>
    </div>
  );
}

/**
 * Result screen: headline numbers, full metrics, WPM graph and character
 * comparison. Saving is explicit, and only possible for signed-in users.
 */
export default function ResultsPanel({
  result,
  canSave,
  saveState,
  saveError,
  onSave,
  onRestart,
}) {
  if (!result) return null;

  const chartData = result.samples.map((sample) => ({
    label: `${sample.second}s`,
    value: sample.wpm,
  }));

  return (
    <section className="ft-results" aria-label="Test results">
      <div className="ft-results-head">
        <div className="ft-results-hero">
          <span className="ft-results-eyebrow">wpm</span>
          <span className="ft-results-wpm">{result.wpm}</span>
          <span className="ft-results-sub">
            {result.accuracy}% accuracy · {result.consistency}% consistency
          </span>
        </div>

        <div className="ft-results-actions">
          <button type="button" className="ft-btn ft-btn-ghost" onClick={onRestart}>
            <span aria-hidden="true">↻</span> Next test
          </button>

          {canSave ? (
            <button
              type="button"
              className="ft-btn ft-btn-primary"
              onClick={onSave}
              disabled={saveState === 'saving' || saveState === 'saved'}
            >
              {saveState === 'saving' && 'Saving…'}
              {saveState === 'saved' && 'Saved'}
              {saveState !== 'saving' && saveState !== 'saved' && 'Save result'}
            </button>
          ) : (
            <Link to="/login" className="ft-btn ft-btn-primary">
              Log in to save
            </Link>
          )}
        </div>
      </div>

      {saveError && <p className="ft-inline-error">{saveError}</p>}
      {saveState === 'saved' && (
        <p className="ft-inline-success">
          Saved to your history. <Link to="/history">View history</Link> · <Link to="/dashboard">Dashboard</Link>
        </p>
      )}
      {!canSave && (
        <p className="ft-muted ft-small m-0">
          Guest results stay in this browser only. Log in to keep them.
        </p>
      )}

      <div className="ft-result-metrics">
        <Metric label="raw wpm" value={result.rawWpm} />
        <Metric label="accuracy" value={result.accuracy} suffix="%" />
        <Metric label="consistency" value={result.consistency} suffix="%" />
        <Metric label="correct chars" value={result.correctCharacters} />
        <Metric label="incorrect chars" value={result.incorrectCharacters} />
        <Metric label="keystroke errors" value={result.totalKeystrokeErrors} />
        <Metric label="total characters" value={result.totalCharacters} />
        <Metric label="duration" value={formatDuration(result.elapsedSeconds)} />
      </div>

      <div className="ft-results-grid">
        <div className="ft-results-chart">
          <LineChart
            title="WPM over time"
            data={chartData}
            color="#7ee787"
            emptyText="The test was too short to record per-second samples."
          />
        </div>
        <div className="ft-results-note">
          <h3 className="ft-small-title">How to read this</h3>
          <p>
            <strong>Incorrect characters</strong> are wrong keys left in the final text.
            <strong> Keystroke errors</strong> also include mistakes you fixed with Backspace.
          </p>
          <p>
            <strong>Consistency</strong> compares each one-second raw WPM sample. It is an
            application-defined measure: 100 means a perfectly steady pace.
          </p>
          <p className="ft-muted m-0">
            Words typed: {result.targetWords} · Practice: {result.config.practiceMode} · Difficulty:{' '}
            {result.config.difficulty}
          </p>
        </div>
      </div>

      <CharacterReview target={result.targetText} typed={result.typedText} />
    </section>
  );
}
