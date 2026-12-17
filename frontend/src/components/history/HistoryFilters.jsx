import { DIFFICULTIES, PRACTICE_MODES } from '../../data/practiceContent';

function Field({ label, value, onChange, options, id }) {
  return (
    <label className="ft-field ft-field-inline" htmlFor={id}>
      <span className="ft-field-label">{label}</span>
      <select id={id} className="form-select ft-select" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Filter and sort controls for the history list. */
export default function HistoryFilters({ filters, onChange }) {
  return (
    <div className="ft-filters">
      <Field
        id="filter-practice"
        label="Practice"
        value={filters.practiceMode}
        onChange={(value) => onChange({ practiceMode: value })}
        options={[{ value: '', label: 'All modes' }, ...PRACTICE_MODES]}
      />
      <Field
        id="filter-mode"
        label="Test type"
        value={filters.mode}
        onChange={(value) => onChange({ mode: value })}
        options={[
          { value: '', label: 'All types' },
          { value: 'time', label: 'Time' },
          { value: 'words', label: 'Words' },
        ]}
      />
      <Field
        id="filter-difficulty"
        label="Difficulty"
        value={filters.difficulty}
        onChange={(value) => onChange({ difficulty: value })}
        options={[{ value: '', label: 'All levels' }, ...DIFFICULTIES]}
      />
      <Field
        id="filter-sort"
        label="Sort by"
        value={filters.sort}
        onChange={(value) => onChange({ sort: value })}
        options={[
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' },
          { value: 'wpm_desc', label: 'WPM high to low' },
          { value: 'wpm_asc', label: 'WPM low to high' },
        ]}
      />
    </div>
  );
}
