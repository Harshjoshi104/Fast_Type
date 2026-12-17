/** Previous / page / next controls for the history list. */
export default function Pagination({ pagination, onPageChange }) {
  const { page, totalPages } = pagination;
  if (totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let index = start; index <= end; index += 1) pages.push(index);

  return (
    <nav className="ft-pagination" aria-label="History pages">
      <button
        type="button"
        className="ft-btn ft-btn-ghost ft-btn-sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
      >
        Previous
      </button>

      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={`ft-page-dot${number === page ? ' is-active' : ''}`}
          onClick={() => onPageChange(number)}
          aria-current={number === page ? 'page' : undefined}
        >
          {number}
        </button>
      ))}

      <button
        type="button"
        className="ft-btn ft-btn-ghost ft-btn-sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </nav>
  );
}
