import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORY_COLORS, SYMPTOM_LABELS } from '../../utils/labels';
import { formatShortDay } from '../../utils/format';

const axis = { fontSize: 12, fill: '#55535f' };
const grid = '#e7e4ee';

export function CycleLengthChart({ data }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Line chart of recorded cycle lengths in days">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="startDate" tickFormatter={formatShortDay} tick={axis} minTickGap={24} />
          <YAxis tick={axis} allowDecimals={false} domain={[0, (max) => Math.max(40, max + 5)]} label={{ value: 'Days', angle: -90, position: 'insideLeft', style: axis, offset: 18 }} />
          <Tooltip labelFormatter={formatShortDay} formatter={(v) => [`${v} days`, 'Cycle length']} />
          <Line type="monotone" dataKey="cycleLengthDays" stroke="#6a54a6" strokeWidth={2} dot={{ r: 3 }} name="Cycle length" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PeriodLengthChart({ data }) {
  return (
    <div className="h-56 w-full" role="img" aria-label="Bar chart of period duration in days">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="startDate" tickFormatter={formatShortDay} tick={axis} minTickGap={24} />
          <YAxis tick={axis} allowDecimals={false} domain={[0, (max) => Math.max(7, max + 1)]} label={{ value: 'Days', angle: -90, position: 'insideLeft', style: axis, offset: 18 }} />
          <Tooltip labelFormatter={formatShortDay} formatter={(v) => [`${v} days`, 'Period duration']} />
          <Bar dataKey="periodDays" fill="#b5566a" radius={[4, 4, 0, 0]} name="Period duration" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SymptomFrequencyChart({ data }) {
  const rows = data.map((d) => ({ ...d, label: SYMPTOM_LABELS[d.category] || d.category }));
  return (
    <div className="w-full" style={{ height: Math.max(180, rows.length * 38 + 40) }} role="img" aria-label="Bar chart of how many times each symptom was logged">
      <ResponsiveContainer>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={grid} horizontal={false} />
          <XAxis type="number" tick={axis} allowDecimals={false} label={{ value: 'Entries logged', position: 'insideBottom', offset: -2, style: axis }} />
          <YAxis type="category" dataKey="label" tick={axis} width={130} />
          <Tooltip formatter={(v, _n, p) => [`${v} (avg. severity ${p.payload.averageSeverity}/5)`, 'Entries']} />
          <Bar dataKey="count" fill="#5f8a69" radius={[0, 4, 4, 0]} name="Entries" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Weekly average severity per category, with recorded period starts as reference lines. */
export function SeverityTrendChart({ rows, categories, periodStarts = [] }) {
  const weekOf = (d) => {
    const t = new Date(`${d}T00:00:00Z`);
    t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
    return t.toISOString().slice(0, 10);
  };
  const weeks = new Set(rows.map((r) => r.weekStart));
  return (
    <div className="h-72 w-full" role="img" aria-label="Line chart of weekly average symptom severity, with recorded period start dates marked">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="weekStart" tickFormatter={formatShortDay} tick={axis} minTickGap={24} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={axis} label={{ value: 'Avg. severity (1–5)', angle: -90, position: 'insideLeft', style: axis, offset: 22 }} />
          <Tooltip labelFormatter={(l) => `Week of ${formatShortDay(l)}`} />
          <Legend formatter={(v) => SYMPTOM_LABELS[v] || v} wrapperStyle={{ fontSize: 12 }} />
          {categories.map((c) => (
            <Line key={c} type="monotone" dataKey={c} name={c} stroke={CATEGORY_COLORS[c] || '#7a7885'} strokeWidth={2} dot={{ r: 3 }} connectNulls />
          ))}
          {[...new Set(periodStarts.map(weekOf))].filter((w) => weeks.has(w)).map((w) => (
            <ReferenceLine key={w} x={w} stroke="#b5566a" strokeDasharray="4 4" />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
