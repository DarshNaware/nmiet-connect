import React, { useState } from 'react';
import type { TriBreakdown } from '../../types';
import { computeTriPercentages } from '../../utils/analytics';

export interface SeriesConfig {
  label: string;
  color: string;
  values: number[];
}

export function TrendLineChart({
  labels,
  series,
  height = 220,
  unit = '%',
  minY = 60,
  maxY = 100,
}: {
  labels: string[];
  series: SeriesConfig[];
  height?: number;
  unit?: string;
  minY?: number;
  maxY?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 640;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const range = Math.max(1, maxY - minY);

  const getX = (idx: number) =>
    labels.length <= 1 ? padL + chartW / 2 : padL + (idx / (labels.length - 1)) * chartW;
  const getY = (val: number) => padT + chartH - ((val - minY) / range) * chartH;

  const yTicks = [minY, minY + range / 2, maxY];

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-4 mb-3">
        {series.map((s) => (
          <div key={s.label} className="inline-flex items-center gap-1.5 text-[12px] text-[#475569]">
            <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span>{s.label}</span>
          </div>
        ))}
        {hoverIdx !== null ? (
          <div className="ml-auto text-[12px] font-mono text-[#172B45] tabular-nums">
            {labels[hoverIdx]}:{' '}
            {series.map((s, i) => (
              <span key={s.label} className="ml-2">
                <span style={{ color: s.color }}>{s.values[hoverIdx]}{unit}</span>
                {i < series.length - 1 ? '' : ''}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Trend line chart"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="#EEF2F6" strokeWidth="1" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#64748B] text-[10.5px] font-mono"
              >
                {Math.round(tick)}{unit}
              </text>
            </g>
          );
        })}

        {hoverIdx !== null ? (
          <line
            x1={getX(hoverIdx)}
            x2={getX(hoverIdx)}
            y1={padT}
            y2={padT + chartH}
            stroke="#CBD5E1"
            strokeDasharray="3 3"
          />
        ) : null}

        {series.map((s) => {
          const points = s.values.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
          return (
            <g key={s.label}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {s.values.map((v, i) => (
                <circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(v)}
                  r={hoverIdx === i ? 4 : 2.5}
                  fill="#FFFFFF"
                  stroke={s.color}
                  strokeWidth="2"
                />
              ))}
            </g>
          );
        })}

        {labels.map((label, i) => (
          <g key={label}>
            <text
              x={getX(i)}
              y={height - 8}
              textAnchor="middle"
              className="fill-[#64748B] text-[10.5px]"
            >
              {label}
            </text>
            <rect
              x={getX(i) - chartW / Math.max(labels.length * 2, 2)}
              y={padT}
              width={chartW / Math.max(labels.length, 1)}
              height={chartH + padB}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function StarDistributionChart({ distribution }: { distribution: [number, number, number, number, number] }) {
  const total = distribution.reduce((s, v) => s + v, 0);
  const rows = [5, 4, 3, 2, 1].map((stars) => {
    const count = distribution[stars - 1];
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { stars, count, pct };
  });

  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.stars} className="flex items-center gap-3 text-[12.5px]">
          <span className="w-12 text-[#475569] font-medium tabular-nums shrink-0">{r.stars} star{r.stars === 1 ? '' : 's'}</span>
          <div className="flex-1 h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${r.pct}%`,
                backgroundColor: r.stars >= 4 ? '#2563EB' : r.stars === 3 ? '#0F766E' : '#D97706',
              }}
            />
          </div>
          <span className="w-16 text-right text-[#64748B] tabular-nums font-mono text-[11.5px] shrink-0">
            {r.count} ({r.pct}%)
          </span>
        </div>
      ))}
    </div>
  );
}

export function TriBreakdownRow({
  label,
  breakdown,
}: {
  label: string;
  breakdown: TriBreakdown;
}) {
  const { yesPct, partiallyPct, noPct, total } = computeTriPercentages(breakdown);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="font-medium text-[#172B45]">{label}</span>
        <span className="text-[12px] text-[#64748B] tabular-nums">
          Yes {yesPct}% · Partially {partiallyPct}% · No {noPct}% ({total})
        </span>
      </div>
      <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden flex">
        <div className="h-full bg-[#16A34A]" style={{ width: `${yesPct}%` }} title={`Yes: ${breakdown.yes}`} />
        <div className="h-full bg-[#D97706]" style={{ width: `${partiallyPct}%` }} title={`Partially: ${breakdown.partially}`} />
        <div className="h-full bg-[#DC2626]" style={{ width: `${noPct}%` }} title={`No: ${breakdown.no}`} />
      </div>
    </div>
  );
}

export function ComparisonBarChart({
  items,
  unit = '%',
  targetValue,
  targetLabel,
}: {
  items: Array<{ label: string; sublabel?: string; value: number; secondary?: number; color?: string }>;
  unit?: string;
  targetValue?: number;
  targetLabel?: string;
}) {
  const maxVal = 100;
  return (
    <div className="space-y-3.5 relative">
      {targetValue !== undefined ? (
        <div className="flex items-center justify-end gap-2 text-[11.5px] text-[#64748B]">
          <span className="w-3 border-t border-dashed border-[#0F766E]" />
          <span>{targetLabel ?? `Target: ${targetValue}${unit}`}</span>
        </div>
      ) : null}
      {items.map((item) => {
        const pct = Math.min(100, Math.max(0, (item.value / maxVal) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[13px]">
              <div className="min-w-0 truncate">
                <span className="font-medium text-[#172B45]">{item.label}</span>
                {item.sublabel ? (
                  <span className="ml-2 text-[12px] text-[#64748B]">{item.sublabel}</span>
                ) : null}
              </div>
              <span className="font-mono text-[12.5px] font-medium text-[#172B45] tabular-nums shrink-0">
                {item.value}{unit}
              </span>
            </div>
            <div className="relative h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: item.color ?? '#2563EB' }}
              />
              {targetValue !== undefined ? (
                <div
                  className="absolute top-0 bottom-0 w-px bg-[#0F766E]"
                  style={{ left: `${targetValue}%` }}
                  aria-hidden="true"
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AttendanceRing({
  percentage,
  size = 112,
  label = 'Attendance',
  color = '#0F766E',
}: {
  percentage: number;
  size?: number;
  label?: string;
  color?: string;
}) {
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, percentage));
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF2F6" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.16,1,0.3,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[20px] font-semibold text-[#172B45] tabular-nums leading-none">
          {clamped.toFixed(0)}%
        </span>
        <span className="text-[11px] text-[#64748B] mt-1">{label}</span>
      </div>
    </div>
  );
}
