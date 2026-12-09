import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORY_COLORS, SYMPTOM_LABELS } from '../../utils/labels';
import { formatShortDay } from '../../utils/format';
import { MOOD_COLORS, MOOD_META, PHASE_COLORS, PHASE_LABELS } from '../../utils/cyclePhases';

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

export function MoodDistributionChart({ data }) {
  const rows = (data || []).map((d) => ({ ...d, label: MOOD_META[d.mood] ? `${MOOD_META[d.mood].emoji} ${MOOD_META[d.mood].label}` : d.mood }));
  if (!rows.length) return <p className="text-sm text-ink-soft">No moods recorded in this range.</p>;
  return (
    <div className="w-full" style={{ height: Math.max(180, rows.length * 38 + 40) }} role="img" aria-label="Bar chart of mood frequency">
      <ResponsiveContainer>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={grid} horizontal={false} />
          <XAxis type="number" tick={axis} allowDecimals={false} label={{ value: 'Days recorded', position: 'insideBottom', offset: -2, style: axis }} />
          <YAxis type="category" dataKey="label" tick={axis} width={130} />
          <Tooltip formatter={(v) => [`${v} day${v === 1 ? '' : 's'}`, 'Recorded']} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} name="Days recorded">
            {rows.map((r) => (
              <Bar key={r.mood} fill={MOOD_COLORS[r.mood] || '#7a7885'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MoodByPhaseChart({ phaseDistribution }) {
  const rows = (phaseDistribution || [])
    .filter((p) => p.phase !== 'unknown' && p.total > 0)
    .map((p) => {
      const row = { phase: PHASE_LABELS[p.phase] || p.phase, fill: PHASE_COLORS[p.phase] };
      for (const d of p.distribution || []) row[d.mood] = d.count;
      return row;
    });
  if (!rows.length) return <p className="text-sm text-ink-soft">No mood records with a known phase in this range.</p>;
  const moods = [...new Set(rows.flatMap((r) => Object.keys(r).filter((k) => MOOD_META[k])))];
  return (
    <div className="h-64 w-full" role="img" aria-label="Stacked bar chart of mood distribution by cycle phase">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="phase" tick={axis} />
          <YAxis tick={axis} allowDecimals={false} label={{ value: 'Days recorded', angle: -90, position: 'insideLeft', style: axis, offset: 18 }} />
          <Tooltip />
          <Legend formatter={(v) => MOOD_META[v]?.label || v} wrapperStyle={{ fontSize: 12 }} />
          {moods.map((m) => (
            <Bar key={m} dataKey={m} stackId="mood" fill={MOOD_COLORS[m] || '#7a7885'} name={m} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PainTrendChart({ data }) {
  if (!data?.length) return <p className="text-sm text-ink-soft">No pain recorded in this range.</p>;
  return (
    <div className="h-64 w-full" role="img" aria-label="Line chart of menstrual pain intensity over time">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatShortDay} tick={axis} minTickGap={24} />
          <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={axis} label={{ value: 'Pain (1–10)', angle: -90, position: 'insideLeft', style: axis, offset: 22 }} />
          <Tooltip labelFormatter={formatShortDay} formatter={(v) => [`${v} / 10`, 'Pain intensity']} />
          <Line type="monotone" dataKey="intensity" stroke="#b5566a" strokeWidth={2} dot={{ r: 3 }} name="Pain intensity" connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PainPerCycleChart({ data }) {
  const rows = (data || []).map((d) => ({ ...d, label: d.cycleStartDate ? formatShortDay(d.cycleStartDate) : 'Outside period' }));
  if (!rows.length) return <p className="text-sm text-ink-soft">No pain recorded in this range.</p>;
  return (
    <div className="h-56 w-full" role="img" aria-label="Bar chart of average menstrual pain per recorded cycle">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={axis} minTickGap={16} />
          <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={axis} label={{ value: 'Avg. pain (1–10)', angle: -90, position: 'insideLeft', style: axis, offset: 22 }} />
          <Tooltip formatter={(v, _n, p) => [`Avg ${v} / 10 (max ${p.payload.max}, ${p.payload.count} day${p.payload.count === 1 ? '' : 's'})`, 'Average pain']} />
          <Bar dataKey="average" fill="#F4A6B7" radius={[4, 4, 0, 0]} name="Average pain" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
