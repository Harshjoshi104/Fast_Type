import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getDashboard } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import StatGrid from '../components/dashboard/StatGrid';
import TrendChart from '../components/dashboard/TrendChart';
import RecentTests from '../components/dashboard/RecentTests';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getDashboard());
    } catch (err) {
      setError(getErrorMessage(err, 'Dashboard data could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="ft-page container-xl">
      <header className="ft-page-head">
        <div>
          <p className="ft-eyebrow">dashboard</p>
          <h1 className="ft-page-title">Welcome back, {firstName}</h1>
          <p className="ft-muted m-0">Your real numbers, calculated from saved tests.</p>
        </div>
        <Link to="/" className="ft-btn ft-btn-primary">
          Start a test
        </Link>
      </header>

      {loading && <Loader label="Loading your statistics…" />}
      {!loading && error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && data && (
        <>
          {data.stats.totalTests === 0 ? (
            <EmptyState
              title="No saved tests yet"
              text="Finish a test on the practice page and press “Save result” to start your history."
              actionLabel="Take your first test"
              actionTo="/"
            />
          ) : (
            <>
              <StatGrid stats={data.stats} />
              <TrendChart trend={data.trend} />

              <div className="ft-two-col">
                <section className="ft-card">
                  <div className="ft-card-head">
                    <h2 className="ft-card-title">Recent tests</h2>
                    <Link to="/history" className="ft-text-link">
                      View all
                    </Link>
                  </div>
                  <RecentTests results={data.recent} />
                </section>

                <section className="ft-card ft-card-quiet">
                  <h2 className="ft-card-title">Keep going</h2>
                  <p className="ft-muted">
                    Consistency is measured from one-second raw WPM samples. Aim for a steady
                    rhythm instead of short bursts.
                  </p>
                  <Link to="/" className="ft-btn ft-btn-ghost ft-btn-sm">
                    Practice again
                  </Link>
                </section>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
