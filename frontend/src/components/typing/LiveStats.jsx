import { formatDuration } from '../../utils/format';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Live counters under the typing area. */
export default function LiveStats({ state, liveStats, remainingSeconds }) {
  const isTime = state.config.mode === 'time';
  const wordsTyped = state.typed ? state.typed.split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="ft-live">
      <div className={`ft-live-item ft-live-timer${isTime && remainingSeconds <= 5 && state.status === 'running' ? ' is-urgent' : ''}`}>
        <span className="ft-live-value">
          {isTime ? formatClock(remainingSeconds ?? state.config.duration) : `${wordsTyped}/${state.config.wordCount}`}
        </span>
        <span className="ft-live-label">{isTime ? 'time left' : 'words'}</span>
      </div>
      <div className="ft-live-item">
        <span className="ft-live-value">{liveStats.wpm}</span>
        <span className="ft-live-label">wpm</span>
      </div>
      <div className="ft-live-item">
        <span className="ft-live-value">{liveStats.rawWpm}</span>
        <span className="ft-live-label">raw</span>
      </div>
      <div className="ft-live-item">
        <span className="ft-live-value">{liveStats.accuracy}%</span>
        <span className="ft-live-label">accuracy</span>
      </div>
      <div className="ft-live-item">
        <span className="ft-live-value">{state.errorEvents}</span>
        <span className="ft-live-label">mistakes</span>
      </div>
      <div className="ft-live-item ft-live-elapsed">
        <span className="ft-live-value">{formatDuration(state.elapsedMs / 1000)}</span>
        <span className="ft-live-label">elapsed</span>
      </div>
    </div>
  );
}
