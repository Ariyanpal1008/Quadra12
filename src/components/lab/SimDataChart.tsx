import {formatNum} from '../../data/simulations/types';

interface SimDataChartProps {
  points: {x: number; y: number; y2?: number}[];
  xLabel: string;
  yLabel: string;
  y2Label?: string;
}

export function SimDataChart({points, xLabel, yLabel, y2Label}: SimDataChartProps) {
  if (!points || points.length < 2) return null;

  const width = 520;
  const height = 220;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xs = points.map((p) => p.x);
  const ys = points.flatMap((p) => (p.y2 !== undefined ? [p.y, p.y2] : [p.y]));
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);

  if (Math.abs(yMax - yMin) < 1e-6) {
    yMin -= 1;
    yMax += 1;
  } else {
    const pad = (yMax - yMin) * 0.08;
    yMin = yMin >= 0 && yMin - pad < 0 ? 0 : yMin - pad;
    yMax += pad;
  }

  const mapX = (x: number) =>
    padL + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const mapY = (y: number) =>
    padT + plotH - ((y - yMin) / (yMax - yMin || 1)) * plotH;

  const path1 = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`)
    .join(' ');

  const hasY2 = points.some((p) => p.y2 !== undefined);
  const path2 = hasY2
    ? points
        .filter((p) => p.y2 !== undefined)
        .map(
          (p, idx) =>
            `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y2!).toFixed(1)}`,
        )
        .join(' ')
    : '';

  const areaPath = `${path1} L ${mapX(points[points.length - 1].x).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${mapX(points[0].x).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];
  const xTicks = [xMin, (xMin + xMax) / 2, xMax];

  return (
    <div className="q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 apple-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
        <span className="text-[11px] font-mono font-semibold text-q12-secondary">
          Response Curve · {yLabel} vs {xLabel}
        </span>
        {hasY2 && y2Label && (
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="inline-flex items-center gap-1 text-q12-accent">
              <span className="w-2.5 h-0.5 bg-current inline-block" /> {yLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-q12-success">
              <span className="w-2.5 h-0.5 bg-current inline-block" /> {y2Label}
            </span>
          </div>
        )}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label={`Graph of ${yLabel} versus ${xLabel}`}
      >
        <defs>
          <pattern
            id="sim-chart-blueprint-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeOpacity="0.16"
            />
          </pattern>
        </defs>

        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="url(#sim-chart-blueprint-grid)"
          className="text-q12-border-strong"
        />

        {/* Horizontal grid lines */}
        {yTicks.map((yt, idx) => {
          const py = mapY(yt);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={py}
                x2={padL + plotW}
                y2={py}
                stroke="currentColor"
                className="text-q12-border"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={py + 3}
                textAnchor="end"
                className="fill-q12-muted text-[10px] font-mono tabular-nums"
              >
                {formatNum(yt, 1)}
              </text>
            </g>
          );
        })}

        {/* Vertical axis & X ticks */}
        <line
          x1={padL}
          y1={padT}
          x2={padL}
          y2={padT + plotH}
          stroke="currentColor"
          className="text-q12-border-strong"
        />
        <line
          x1={padL}
          y1={padT + plotH}
          x2={padL + plotW}
          y2={padT + plotH}
          stroke="currentColor"
          className="text-q12-border-strong"
        />

        {xTicks.map((xt, idx) => {
          const px = mapX(xt);
          return (
            <text
              key={idx}
              x={px}
              y={padT + plotH + 14}
              textAnchor={idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'}
              className="fill-q12-muted text-[10px] font-mono tabular-nums"
            >
              {formatNum(xt, 1)}
            </text>
          );
        })}

        <text
          x={padL + plotW / 2}
          y={height - 4}
          textAnchor="middle"
          className="fill-q12-secondary text-[10px] font-medium"
        >
          {xLabel}
        </text>

        {/* Subtle area fill */}
        <path d={areaPath} className="fill-q12-accent" fillOpacity={0.11} />

        {/* Series 1 */}
        <path
          d={path1}
          fill="none"
          className="stroke-q12-accent"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Optional Series 2 */}
        {path2 && (
          <path
            d={path2}
            fill="none"
            className="stroke-q12-success"
            strokeWidth={2.2}
            strokeDasharray="5 3"
            strokeLinecap="round"
          />
        )}

        {/* Data markers */}
        {points.length <= 28 &&
          points.map((p, idx) => (
            <circle
              key={idx}
              cx={mapX(p.x)}
              cy={mapY(p.y)}
              r={2.5}
              className="fill-q12-accent"
            />
          ))}
      </svg>
    </div>
  );
}
