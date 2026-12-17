import { DIFFICULTIES, PRACTICE_MODES, TIME_OPTIONS, WORD_OPTIONS } from '../../data/practiceContent';

function SegButton({ active, onClick, children, title }) {
  return (
    <button
      type="button"
      className={`ft-seg${active ? ' is-active' : ''}`}
      aria-pressed={active}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  );
}

function formatTime(seconds) {
  return seconds >= 60 ? `${seconds / 60}m` : `${seconds}s`;
}

/**
 * Toolbar for changing the test configuration. A change resets the test and
 * is written to the URL query string by the Home page.
 */
export default function ConfigBar({ config, onChange }) {
  return (
    <div className="ft-config" role="toolbar" aria-label="Test configuration">
      <div className="ft-config-group">
        <SegButton active={config.mode === 'time'} onClick={() => onChange({ mode: 'time' })}>
          Time
        </SegButton>
        <SegButton active={config.mode === 'words'} onClick={() => onChange({ mode: 'words' })}>
          Words
        </SegButton>
      </div>

      <span className="ft-config-divider" aria-hidden="true" />

      <div className="ft-config-group">
        {config.mode === 'time'
          ? TIME_OPTIONS.map((seconds) => (
              <SegButton
                key={seconds}
                active={config.duration === seconds}
                onClick={() => onChange({ mode: 'time', duration: seconds })}
              >
                {formatTime(seconds)}
              </SegButton>
            ))
          : WORD_OPTIONS.map((count) => (
              <SegButton
                key={count}
                active={config.wordCount === count}
                onClick={() => onChange({ mode: 'words', wordCount: count })}
              >
                {count}
              </SegButton>
            ))}
      </div>

      <span className="ft-config-divider" aria-hidden="true" />

      <div className="ft-config-group">
        {PRACTICE_MODES.map((item) => (
          <SegButton
            key={item.value}
            active={config.practiceMode === item.value}
            onClick={() => onChange({ practiceMode: item.value })}
          >
            {item.label}
          </SegButton>
        ))}
      </div>

      <span className="ft-config-divider" aria-hidden="true" />

      <div className="ft-config-group">
        {DIFFICULTIES.map((item) => (
          <SegButton
            key={item.value}
            active={config.difficulty === item.value}
            onClick={() => onChange({ difficulty: item.value })}
          >
            {item.label}
          </SegButton>
        ))}
      </div>
    </div>
  );
}
