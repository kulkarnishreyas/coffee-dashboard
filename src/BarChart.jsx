import { useState } from 'react';

// A small dependency-free SVG bar chart: one series, rounded bar tops,
// faint gridlines, and a hover tooltip on each bar.
export default function BarChart({ title, data, labelKey, valueKey, unit }) {
  const [hover, setHover] = useState(null);

  const W = 600;
  const H = 260;
  const pad = { top: 16, right: 12, bottom: 30, left: 44 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  const niceMax = Math.ceil(max / 50) * 50;
  const ticks = [0, niceMax / 2, niceMax];
  const slot = innerW / data.length;
  const barW = Math.min(40, slot * 0.6);

  const yFor = (v) => pad.top + innerH - (v / niceMax) * innerH;

  // bar with 4px rounded top corners, flat on the baseline
  const barPath = (x, y, w, h) => {
    const r = Math.min(4, h, w / 2);
    return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
  };

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={pad.left} x2={W - pad.right} y1={yFor(t)} y2={yFor(t)} />
            <text className="tick" x={pad.left - 8} y={yFor(t)} textAnchor="end" dominantBaseline="middle">
              {t}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const v = d[valueKey];
          const x = pad.left + i * slot + (slot - barW) / 2;
          const y = yFor(v);
          return (
            <g key={d[labelKey]} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              {/* invisible, larger hit area so hovering is easy */}
              <rect x={pad.left + i * slot} y={pad.top} width={slot} height={innerH} fill="transparent" />
              <path className={hover === i ? 'bar active' : 'bar'} d={barPath(x, y, barW, yFor(0) - y)} />
              <text className="tick" x={x + barW / 2} y={H - 8} textAnchor="middle">
                {d[labelKey]}
              </text>
            </g>
          );
        })}
      </svg>

      {hover !== null && (
        <div
          className="tooltip"
          style={{
            left: `${((pad.left + hover * slot + slot / 2) / W) * 100}%`,
            top: `${(yFor(data[hover][valueKey]) / H) * 100}%`,
          }}
        >
          <strong>{data[hover][labelKey]}</strong> · {data[hover][valueKey]} {unit}
        </div>
      )}
    </figure>
  );
}
