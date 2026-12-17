import LineChart from '../common/LineChart';
import { formatDate } from '../../utils/format';

/** WPM and accuracy trends for the last saved tests (oldest to newest). */
export default function TrendChart({ trend = [] }) {
  const wpmData = trend.map((item) => ({ label: formatDate(item.createdAt), value: item.wpm }));
  const accuracyData = trend.map((item) => ({ label: formatDate(item.createdAt), value: item.accuracy }));

  return (
    <div className="ft-chart-grid">
      <div className="ft-card">
        <LineChart
          title="WPM trend"
          data={wpmData}
          color="#7ee787"
          unit=" wpm"
          emptyText="Complete a test to start your WPM trend."
        />
      </div>
      <div className="ft-card">
        <LineChart
          title="Accuracy trend"
          data={accuracyData}
          color="#f5c542"
          unit="%"
          fixedMax={100}
          emptyText="Complete a test to start your accuracy trend."
        />
      </div>
    </div>
  );
}
