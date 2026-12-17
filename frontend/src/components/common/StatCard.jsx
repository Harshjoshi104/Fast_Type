export default function StatCard({ label, value, suffix, hint }) {
  return (
    <div className="ft-stat-card">
      <span className="ft-stat-label">{label}</span>
      <span className="ft-stat-value">
        {value}
        {suffix && <span className="ft-stat-suffix">{suffix}</span>}
      </span>
      {hint && <span className="ft-stat-hint">{hint}</span>}
    </div>
  );
}
