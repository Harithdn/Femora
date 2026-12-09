import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const addDaysISO = (s, n) => new Date(Date.parse(`${s}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** Month grid. Recorded period days are solid; the estimate window (if any) is dashed and labelled. */
export default function CycleCalendar({ cycles = [], estimate = null }) {
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const recorded = useMemo(() => {
    const set = new Set();
    for (const c of cycles) {
      const end = c.endDate || c.startDate;
      for (let d = c.startDate, i = 0; d <= end && i < 40; d = addDaysISO(d, 1), i += 1) set.add(d);
    }
    return set;
  }, [cycles]);

  const estimated = useMemo(() => {
    const set = new Set();
    if (estimate) for (let d = estimate.earliestDate, i = 0; d <= estimate.latestDate && i < 40; d = addDaysISO(d, 1), i += 1) set.add(d);
    return set;
  }, [estimate]);

  const first = new Date(Date.UTC(view.y, view.m, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const title = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
  const move = (delta) => {
    const d = new Date(Date.UTC(view.y, view.m + delta, 1));
    setView({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <button className="btn-ghost !p-2" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
        <h2 className="font-medium" aria-live="polite">{title}</h2>
        <button className="btn-ghost !p-2" onClick={() => move(1)} aria-label="Next month"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-faint" aria-hidden>
        {DOW.map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1" role="grid" aria-label={`Calendar for ${title}`}>
        {cells.map((day, i) => {
          if (!day) return <div key={`e${i}`} />;
          const key = iso(view.y, view.m, day);
          const isRec = recorded.has(key);
          const isEst = !isRec && estimated.has(key);
          return (
            <div
              key={key}
              role="gridcell"
              aria-label={`${day} ${title}${isRec ? ', recorded period day' : isEst ? ', estimated window' : ''}`}
              className={`grid aspect-square place-items-center rounded-lg text-sm ${
                isRec ? 'bg-rose-500 font-medium text-white' : isEst ? 'border border-dashed border-rose-500 text-rose-700' : 'text-ink-soft'
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-500" /> Recorded period day</span>
        {estimate && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-dashed border-rose-500" /> Estimated window (not a prediction)</span>}
      </div>
    </div>
  );
}
