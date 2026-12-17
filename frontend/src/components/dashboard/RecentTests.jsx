import { Link } from 'react-router-dom';
import { formatDate, titleCase } from '../../utils/format';

/** The five latest saved results. */
export default function RecentTests({ results = [] }) {
  if (results.length === 0) {
    return <p className="ft-muted m-0">No tests saved yet.</p>;
  }

  return (
    <ul className="ft-recent-list">
      {results.map((result) => (
        <li key={result._id} className="ft-recent-item">
          <Link to={`/history/${result._id}`} className="ft-recent-link">
            <span className="ft-recent-main">
              <span className="ft-recent-wpm">{result.wpm} wpm</span>
              <span className="ft-recent-meta">
                {titleCase(result.practiceMode)} · {titleCase(result.difficulty)} ·{' '}
                {result.mode === 'time' ? `${result.duration}s` : `${result.targetWords} words`}
              </span>
            </span>
            <span className="ft-recent-side">
              <span>{result.accuracy}%</span>
              <span className="ft-muted">{formatDate(result.createdAt)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
