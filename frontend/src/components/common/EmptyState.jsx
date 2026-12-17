import { Link } from 'react-router-dom';

export default function EmptyState({ title, text, actionLabel, actionTo }) {
  return (
    <div className="ft-empty">
      <div className="ft-empty-mark" aria-hidden="true">⌨</div>
      <h2 className="ft-empty-title">{title}</h2>
      {text && <p className="ft-muted m-0">{text}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="ft-btn ft-btn-primary ft-btn-sm">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
