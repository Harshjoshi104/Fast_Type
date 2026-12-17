import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { deleteResult, getResults } from '../services/testService';
import { getErrorMessage } from '../services/api';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import HistoryFilters from '../components/history/HistoryFilters';
import HistoryTable from '../components/history/HistoryTable';
import Pagination from '../components/history/Pagination';

const FILTER_KEYS = { practiceMode: 'practice', mode: 'mode', difficulty: 'difficulty', sort: 'sort' };

export default function History() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    practiceMode: searchParams.get('practice') || '',
    mode: searchParams.get('mode') || '',
    difficulty: searchParams.get('difficulty') || '',
    sort: searchParams.get('sort') || 'newest',
  };
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [data, setData] = useState({ results: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [notice, setNotice] = useState('');

  const queryKey = searchParams.toString();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getResults({
        practiceMode: filters.practiceMode || undefined,
        mode: filters.mode || undefined,
        difficulty: filters.difficulty || undefined,
        sort: filters.sort,
        page,
        limit: 10,
      });
      setData(response);
    } catch (err) {
      setError(getErrorMessage(err, 'Your history could not be loaded.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  useEffect(() => {
    load();
  }, [load]);

  const updateFilters = (patch) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      const paramName = FILTER_KEYS[key] || key;
      if (value) params.set(paramName, value);
      else params.delete(paramName);
    });
    params.delete('page');
    setNotice('');
    setSearchParams(params);
  };

  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage > 1) params.set('page', String(nextPage));
    else params.delete('page');
    setSearchParams(params);
  };

  const handleDelete = async (result) => {
    const confirmed = window.confirm('Delete this test result? This cannot be undone.');
    if (!confirmed) return;

    setDeletingId(result._id);
    setError('');
    try {
      await deleteResult(result._id);
      setNotice('Test deleted.');
      if (data.results.length === 1 && page > 1) changePage(page - 1);
      else load();
    } catch (err) {
      setError(getErrorMessage(err, 'The test could not be deleted.'));
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = filters.practiceMode || filters.mode || filters.difficulty;

  return (
    <div className="ft-page container-xl">
      <header className="ft-page-head">
        <div>
          <p className="ft-eyebrow">history</p>
          <h1 className="ft-page-title">Saved tests</h1>
          <p className="ft-muted m-0">Filter, sort and review every result you saved.</p>
        </div>
      </header>

      <HistoryFilters filters={filters} onChange={updateFilters} />

      {notice && <p className="ft-inline-success">{notice}</p>}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {loading && <Loader label="Loading results…" />}

      {!loading && !error && (
        <div className="ft-card ft-table-card">
          {data.results.length === 0 && !hasFilters ? (
            <EmptyState
              title="Your history is empty"
              text="Save a finished test to see it here."
              actionLabel="Take a test"
              actionTo="/"
            />
          ) : (
            <>
              <HistoryTable results={data.results} deletingId={deletingId} onDelete={handleDelete} />
              {data.pagination && (
                <div className="ft-table-foot">
                  <span className="ft-muted ft-small">
                    {data.pagination.total} result{data.pagination.total === 1 ? '' : 's'} · page{' '}
                    {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <Pagination pagination={data.pagination} onPageChange={changePage} />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
