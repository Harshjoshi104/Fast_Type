export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="ft-alert" role="alert">
      <span className="ft-alert-icon" aria-hidden="true">!</span>
      <div className="ft-alert-body">
        <p className="m-0">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="ft-btn ft-btn-ghost ft-btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
