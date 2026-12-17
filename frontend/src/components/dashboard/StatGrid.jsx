import StatCard from '../common/StatCard';
import { formatDuration } from '../../utils/format';

/** Five headline statistics from real saved results. */
export default function StatGrid({ stats }) {
  return (
    <div className="ft-stat-grid">
      <StatCard label="Tests completed" value={stats.totalTests} />
      <StatCard label="Best WPM" value={stats.bestWpm} suffix="wpm" />
      <StatCard label="Average WPM" value={stats.averageWpm} suffix="wpm" />
      <StatCard label="Average accuracy" value={stats.averageAccuracy} suffix="%" />
      <StatCard label="Typing time" value={formatDuration(stats.totalTimeSeconds)} />
    </div>
  );
}
