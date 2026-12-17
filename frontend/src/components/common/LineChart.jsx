import { useId, useMemo } from 'react';

const WIDTH = 640;
const HEIGHT = 220;
const PADDING = { top: 18, right: 18, bottom: 30, left: 40 };

/**
 * Small dependency-free SVG line chart used for WPM and accuracy trends.
 * `data` is an array of { label, value }.
 */
export default function LineChart({
  title,
  data = [],
  color = '#7ee787',
  unit = '',
  fixedMax = null,
  emptyText = 'Not enough data yet.',
}) {
  const gradientId = useId().replace(/:/g, '');

  const chart = useMemo(() => {
    const values = data.map((item) => Number(item.value) || 0);
    const maxValue = fixedMax ?? Math.max(1, ...values);
    const safeMax = maxValue > 0 ? maxValue : 1;
    const innerWidth = WIDTH - PADDING.left - PADDING.right;
    const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
    const step = data.length > 1 ? innerWidth / (data.length - 1) : 0;

    const points = data.map((item, index) => {
      const x = PADDING.left + (data.length === 1 ? innerWidth / 2 : index * step);
      const y = PADDING.top + innerHeight - (Math.min(Number(item.value) || 0, safeMax) / safeMax) * innerHeight;
      return { x, y, value: Number(item.value) || 0, label: item.label };
    });

    const line = points.map((point) => `${point.x},${point.y}`).join(' ');
    const area = points.length
      ? `M ${points[0].x},${PADDING.top + innerHeight} L ${points
          .map((point) => `${point.x},${point.y}`)
          .join(' L ')} L ${points[points.length - 1].x},${PADDING.top + innerHeight} Z`
      : '';

    return { points, line, area, safeMax };
  }, [data, fixedMax]);

  if (!data.length) {
    return <p className="ft-chart-empty">{emptyText}</p>;
  }

  const gridValues = [0, 0.25, 0.5, 0.75, 1];
  const labelIndexes = data.length <= 3
    ? data.map((_, index) => index)
    : [0, Math.floor((data.length - 1) / 2), data.length - 1];

  return (
    <figure className="ft-chart m-0">
      <figcaption className="ft-chart-title">{title}</figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="ft-chart-svg"
        role="img"
        aria-label={`${title} chart with ${data.length} points`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((fraction) => {
          const y = PADDING.top + (HEIGHT - PADDING.top - PADDING.bottom) * (1 - fraction);
          const value = Math.round(chart.safeMax * fraction);
          return (
            <g key={fraction}>
              <line
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y}
                y2={y}
                className="ft-chart-grid"
              />
              <text x={PADDING.left - 8} y={y + 4} textAnchor="end" className="ft-chart-axis">
                {value}
              </text>
            </g>
          );
        })}

        {chart.area && <path d={chart.area} fill={`url(#${gradientId})`} />}
        <polyline points={chart.line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {chart.points.map((point, index) => (
          <circle key={data[index].label + index} cx={point.x} cy={point.y} r="3.5" fill={color}>
            <title>{`${point.label}: ${point.value}${unit}`}</title>
          </circle>
        ))}

        {labelIndexes.map((index) => (
          <text
            key={index}
            x={chart.points[index].x}
            y={HEIGHT - 8}
            textAnchor={index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}
            className="ft-chart-axis"
          >
            {data[index].label}
          </text>
        ))}
      </svg>
    </figure>
  );
}
