export default function Loader({ label = 'Loading…', compact = false }) {
  return (
    <div className={`ft-loader${compact ? ' is-compact' : ''}`} role="status" aria-live="polite">
      <span className="ft-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
