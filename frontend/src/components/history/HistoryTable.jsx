import { Link } from 'react-router-dom';
import { formatDateTime, titleCase } from '../../utils/format';

/** Result rows with a detail link and a delete action. */
export default function HistoryTable({ results, deletingId, onDelete }) {
  if (results.length === 0) {
    return <p className="ft-muted m-0">No tests match these filters.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table ft-table align-middle">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Practice</th>
            <th scope="col">Test</th>
            <th scope="col">Difficulty</th>
            <th scope="col" className="text-end">WPM</th>
            <th scope="col" className="text-end">Accuracy</th>
            <th scope="col" className="text-end">Consistency</th>
            <th scope="col" className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result._id}>
              <td>
                <Link to={`/history/${result._id}`} className="ft-table-link">
                  {formatDateTime(result.createdAt)}
                </Link>
              </td>
              <td>{titleCase(result.practiceMode)}</td>
              <td>{result.mode === 'time' ? `${result.duration}s` : `${result.targetWords} words`}</td>
              <td>{titleCase(result.difficulty)}</td>
              <td className="text-end ft-mono">{result.wpm}</td>
              <td className="text-end ft-mono">{result.accuracy}%</td>
              <td className="text-end ft-mono">{result.consistency}%</td>
              <td className="text-end">
                <div className="d-inline-flex gap-2">
                  <Link to={`/history/${result._id}`} className="ft-btn ft-btn-ghost ft-btn-xs">
                    View
                  </Link>
                  <button
                    type="button"
                    className="ft-btn ft-btn-danger ft-btn-xs"
                    onClick={() => onDelete(result)}
                    disabled={deletingId === result._id}
                  >
                    {deletingId === result._id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
