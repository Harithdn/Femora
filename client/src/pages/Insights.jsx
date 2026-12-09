import { useState } from 'react';
import { LineChart as LineIcon } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorState, Notice, PageHeader, Spinner, StatTile } from '../components/common/ui';
import { CycleLengthChart, PeriodLengthChart, SeverityTrendChart, SymptomFrequencyChart } from '../components/tracking/Charts';
import { SYMPTOM_LABELS } from '../utils/labels';

const CYCLE_RANGES = [[3, '3 months'], [6, '6 months'], [12, '12 months'], [24, '2 years']];
const SYMPTOM_RANGES = [[30, '30 days'], [90, '90 days'], [180, '6 months'], [365, '1 year']];

export default function Insights() {
  const [months, setMonths] = useState(12);
  const [days, setDays] = useState(90);
  const cycles = useFetch('/insights/cycles', { months });
  const symptoms = useFetch('/insights/symptoms', { days });
  const [selected, setSelected] = useState(null);

  const sd = symptoms.data;
  const cats = sd ? sd.frequency.map((f) => f.category) : [];
  const shown = selected ?? cats.slice(0, 3);

  const toggle = (c) => setSelected(shown.includes(c) ? shown.filter((x) => x !== c) : [...shown, c]);

  return (
    <>
      <PageHeader title="Insights & Trends" description="Longer-term views built only from your own records. Gaps stay gaps — nothing is estimated to fill them." />

      <section aria-labelledby="ic" className="mb-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="ic" className="font-display text-2xl">Menstrual cycles</h2>
          <label className="flex items-center gap-2 text-sm">Range
            <select className="input !w-auto" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
              {CYCLE_RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        {cycles.loading && <Spinner />}
        {cycles.error && <ErrorState message={cycles.error} onRetry={cycles.reload} />}
        {cycles.data && (cycles.data.cycles.length === 0 ? (
          <EmptyState icon={LineIcon} title="No periods recorded in this range">Try a longer range, or log a period in the Cycle Tracker.</EmptyState>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile label="Average cycle" value={cycles.data.stats.averageCycleLengthDays ?? '—'} sub="days (all history)" />
              <StatTile label="Shortest" value={cycles.data.stats.shortestCycleDays ?? '—'} />
              <StatTile label="Longest" value={cycles.data.stats.longestCycleDays ?? '—'} />
              <StatTile label="Spread" value={cycles.data.stats.variationDays ?? '—'} sub="days between shortest and longest" />
            </div>
            {cycles.data.stats.observations.length > 0 && <Notice title="Observations">{cycles.data.stats.observations.map((o) => <p key={o} className="mb-1">{o}</p>)}</Notice>}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="card">
                <h3 className="mb-2 font-medium">Cycle length over time</h3>
                {cycles.data.lengthSeries.length ? <CycleLengthChart data={cycles.data.lengthSeries} /> : <p className="text-sm text-ink-soft">Needs two or more recorded period starts.</p>}
              </div>
              <div className="card">
                <h3 className="mb-2 font-medium">Period duration</h3>
                {cycles.data.periodSeries.length ? <PeriodLengthChart data={cycles.data.periodSeries} /> : <p className="text-sm text-ink-soft">Record end dates to see how long your periods last.</p>}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="is">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="is" className="font-display text-2xl">Self-reported symptoms</h2>
          <label className="flex items-center gap-2 text-sm">Range
            <select className="input !w-auto" value={days} onChange={(e) => { setDays(Number(e.target.value)); setSelected(null); }}>
              {SYMPTOM_RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        {symptoms.loading && <Spinner />}
        {symptoms.error && <ErrorState message={symptoms.error} onRetry={symptoms.reload} />}
        {sd && (sd.totalEntries === 0 ? (
          <EmptyState icon={LineIcon} title="No symptoms logged in this range">Log symptoms in the Symptom Tracker to see frequency and severity trends.</EmptyState>
        ) : (
          <div className="space-y-4">
            <div className="card">
              <h3 className="mb-2 font-medium">How often each symptom was logged</h3>
              <SymptomFrequencyChart data={sd.frequency} />
            </div>
            <div className="card">
              <h3 className="mb-1 font-medium">Weekly average severity</h3>
              <p className="mb-3 text-xs text-ink-faint">Dashed vertical lines mark weeks in which you recorded a period start.</p>
              <fieldset className="mb-3 flex flex-wrap gap-2">
                <legend className="sr-only">Symptoms to plot</legend>
                {cats.map((c) => (
                  <label key={c} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${shown.includes(c) ? 'border-lavender-500 bg-lavender-50 text-lavender-700' : 'border-ink/20 text-ink-soft'}`}>
                    <input type="checkbox" className="sr-only" checked={shown.includes(c)} onChange={() => toggle(c)} />
                    {SYMPTOM_LABELS[c]}
                  </label>
                ))}
              </fieldset>
              <SeverityTrendChart rows={sd.weeklySeverity} categories={shown} periodStarts={sd.periodStarts} />
            </div>
            <Notice>{sd.note} Many things — sleep, stress, illness, changes in routine — can affect how you feel.</Notice>
          </div>
        ))}
      </section>
    </>
  );
}
