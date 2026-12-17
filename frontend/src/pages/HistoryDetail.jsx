import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteResult, getResult } from '../services/testService';
import { getErrorMessage } from '../services/api';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import StatCard from '../components/common/StatCard';
import { formatDateTime, formatDuration, titleCase } from '../utils/format';

export default function HistoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await getResult(id));
    } catch (err) {
      setError(getErrorMessage(err, 'This test could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this test result? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await deleteResult(id);
      navigate('/history', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'The test could not be deleted.'));
      setDeleting(false);
    }
  };

  return (
    <div className="ft-page container-xl">
      <p className="ft-breadcrumb">
        <Link to="/history">← Back to history</Link>
      </p>

      {loading && <Loader label="Loading test details…" />}
      {!loading && error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && result && (
        <>
          <header className="ft-page-head">
            <div>
              <p className="ft-eyebrow">{titleCase(result.practiceMode)} practice</p>
              <h1 className="ft-page-title">{result.wpm} WPM result</h1>
              <p className="ft-muted m-0">{formatDateTime(result.createdAt)}</p>
            </div>
            <button type="button" className="ft-btn ft-btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete test'}
            </button>
          </header>

          <section className="ft-detail-summary">
            <div className="ft-detail-score">
              <span className="ft-results-eyebrow">words per minute</span>
              <span className="ft-detail-wpm">{result.wpm}</span>
              <span className="ft-muted">
                {result.accuracy}% accuracy · {result.consistency}% consistency
              </span>
            </div>
            <dl className="ft-detail-meta">
              <div>
                <dt>Test type</dt>
                <dd>{titleCase(result.mode)}</dd>
              </div>
              <div>
                <dt>Setting</dt>
                <dd>{result.mode === 'time' ? `${result.duration}s` : `${result.targetWords} words`}</dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd>{titleCase(result.difficulty)}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{formatDuration(result.duration)}</dd>
              </div>
            </dl>
          </section>

          <div className="ft-stat-grid">
            <StatCard label="Raw WPM" value={result.rawWpm} suffix="wpm" />
            <StatCard label="Correct characters" value={result.correctCharacters} />
            <StatCard label="Incorrect characters" value={result.incorrectCharacters} />
            <StatCard label="Keystroke errors" value={result.totalKeystrokeErrors} />
            <StatCard label="Total characters" value={result.totalCharacters} />
          </div>

          <p className="ft-muted ft-small">
            Incorrect characters were still wrong when the test ended. Keystroke errors count every
            wrong key, including ones fixed with Backspace.
          </p>
        </>
      )}
    </div>
  );
}
