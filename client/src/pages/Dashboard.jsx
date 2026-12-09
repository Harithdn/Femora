import { Link } from 'react-router-dom';
import { Activity, CalendarDays, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorState, Notice, PageHeader, Spinner, StatTile } from '../components/common/ui';
import { CycleLengthChart, MoodDistributionChart, PainTrendChart, SymptomFrequencyChart } from '../components/tracking/Charts';
import { REC_CATEGORY_LABELS, RESOURCE_CATEGORY_LABELS, SEVERITY_LABELS, SYMPTOM_LABELS } from '../utils/labels';
import { MOOD_META, PHASE_LABELS } from '../utils/cyclePhases';
import { formatDay, formatDateTime, timeAgo } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch('/dashboard/summary');

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.displayName}`}
        description="A summary of what you have recorded. Everything here comes from your own entries."
        actions={
          <>
            <Link to="/app/cycles" className="btn-primary"><CalendarDays size={16} aria-hidden /> Log a period</Link>
            <Link to="/app/symptoms" className="btn-secondary"><Activity size={16} aria-hidden /> Log a symptom</Link>
          </>
        }
      />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && <Body d={data} />}
    </>
  );
}

function Body({ d }) {
  const s = d.cycleStats;
  const phaseModel = d.phaseModel ?? null;
  const moodStats = d.moodStats ?? null;
  const painStats = d.painStats ?? null;
  const insufficient = !d.hasCycleData && !d.hasSymptomData && !d.hasMoodData && !d.hasPainData;
  const currentPhase = phaseModel?.currentPhase?.phase;
  const nextPeriod = phaseModel?.nextPeriod ?? (s.estimate ? { startDate: s.estimate.nextPeriodStartDate } : null);
  const ovulation = phaseModel?.fertility?.available ? phaseModel.fertility.ovulationDate : null;

  return (
    <div className="space-y-6">
      {insufficient && (
        <Notice tone="calm" title="Let’s get started">
          There’s nothing to show yet. Log a period or a symptom and your summary and charts will appear here. We never fill gaps with made-up numbers.
        </Notice>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Current cycle day" value={phaseModel?.currentCycle?.cycleDay ?? '—'} sub={currentPhase ? `${PHASE_LABELS[currentPhase]} phase` : 'needs a recorded period'} />
        <StatTile label="Last recorded period" value={s.lastPeriod ? formatDay(s.lastPeriod.startDate).replace(/ \d{4}$/, '') : '—'} sub={s.lastPeriod ? (s.lastPeriod.periodDays ? `${s.lastPeriod.periodDays} days` : 'end date not recorded') : 'none yet'} />
        <StatTile label="Next period (est.)" value={nextPeriod ? formatDay(nextPeriod.startDate).replace(/ \d{4}$/, '') : '—'} sub={nextPeriod ? 'estimated' : 'not enough data yet'} />
        <StatTile label="Est. ovulation" value={ovulation ? formatDay(ovulation).replace(/ \d{4}$/, '') : '—'} sub={ovulation ? 'estimated' : 'not enough data yet'} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Last cycle length" value={s.lastCycleLengthDays ?? '—'} sub={s.lastCycleLengthDays ? 'days' : 'needs two recorded starts'} />
        <StatTile label="Recorded cycles" value={s.recordedPeriods} sub={s.variationDays !== null ? `spread of ${s.variationDays} days` : 'variation needs 3+ periods'} />
        <StatTile label="Symptoms (30 days)" value={(d.symptomSummary ?? []).reduce((n, x) => n + x.count, 0)} />
        <StatTile label="Moods recorded" value={moodStats?.totalEntries ?? 0} sub={moodStats?.mostFrequentMood ? `most often: ${MOOD_META[moodStats.mostFrequentMood]?.label ?? moodStats.mostFrequentMood}` : 'none yet'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card" aria-labelledby="d-cycle">
          <h2 id="d-cycle" className="mb-2 font-medium">Cycle history</h2>
          {d.cycleChart.length ? <CycleLengthChart data={d.cycleChart} /> : (
            <EmptyState icon={CalendarDays} title="Not enough cycle data">Cycle lengths appear once you have recorded at least two period start dates.</EmptyState>
          )}
        </section>
        <section className="card" aria-labelledby="d-sym">
          <h2 id="d-sym" className="mb-2 font-medium">Symptoms logged in the last 30 days</h2>
          {d.symptomSummary.length ? <SymptomFrequencyChart data={d.symptomSummary} /> : (
            <EmptyState icon={Activity} title="No recent symptoms">Entries from the last 30 days will be summarised here.</EmptyState>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card" aria-labelledby="d-mood">
          <h2 id="d-mood" className="mb-2 font-medium">Mood patterns (last 90 days)</h2>
          {moodStats?.totalEntries ? (
            <>
              <MoodDistributionChart data={moodStats.distribution} />
              <p className="mt-2 text-xs text-ink-faint">{moodStats.note}</p>
            </>
          ) : (
            <EmptyState icon={CalendarDays} title="No moods recorded yet">Open any date on the cycle calendar to record how you felt that day.</EmptyState>
          )}
        </section>
        <section className="card" aria-labelledby="d-pain">
          <h2 id="d-pain" className="mb-2 font-medium">Menstrual pain (recorded days)</h2>
          {painStats?.totalEntries ? (
            <>
              <p className="mb-2 text-sm text-ink-soft">
                Average {painStats.averageIntensity}/10 · Highest {painStats.maxIntensity}/10 · {painStats.totalEntries} day{painStats.totalEntries === 1 ? '' : 's'} recorded
              </p>
              <PainTrendChart data={painStats.trend} />
              <p className="mt-2 text-xs text-ink-faint">{painStats.note}</p>
            </>
          ) : (
            <EmptyState icon={CalendarDays} title="No pain recorded yet">Record pain on days within a recorded period using the calendar.</EmptyState>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card" aria-labelledby="d-recent">
          <h2 id="d-recent" className="mb-3 font-medium">Recent symptom entries</h2>
          {d.recentSymptoms.length ? (
            <ul className="divide-y divide-ink/10">
              {d.recentSymptoms.map((x) => (
                <li key={x.id} className="py-2 text-sm">
                  <span className="font-medium">{x.category === 'other' ? x.customName : SYMPTOM_LABELS[x.category]}</span>{' '}
                  <span className="chip">{x.severity}/5 · {SEVERITY_LABELS[x.severity]}</span>
                  <p className="text-xs text-ink-faint">{formatDateTime(x.recordedAt)}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-ink-soft">No entries yet.</p>}
          <h3 className="mb-2 mt-5 text-sm font-medium">Recent activity</h3>
          {d.recentActivity.length ? (
            <ul className="space-y-1 text-sm text-ink-soft">
              {d.recentActivity.map((a, i) => <li key={i}>{a.label} · <span className="text-ink-faint">{timeAgo(a.at)}</span></li>)}
            </ul>
          ) : <p className="text-sm text-ink-soft">Nothing logged yet.</p>}
        </section>

        <section className="card" aria-labelledby="d-sugg">
          <h2 id="d-sugg" className="mb-1 flex items-center gap-2 font-medium"><Sparkles size={16} aria-hidden /> General wellness suggestions</h2>
          <p className="mb-3 text-xs text-ink-faint">Educational ideas chosen by simple rules from your preferences — not medical advice.</p>
          <ul className="space-y-3">
            {d.suggestions.map((r) => (
              <li key={r.id} className="text-sm">
                <p className="font-medium">{r.title} <span className="chip ml-1">{REC_CATEGORY_LABELS[r.category]}</span></p>
                <p className="text-xs text-ink-soft">Why: {r.reason}</p>
              </li>
            ))}
          </ul>
          <Link to="/app/recommendations" className="mt-3 inline-block text-sm font-medium text-lavender-700 underline">See all suggestions</Link>
        </section>
      </div>

      <section aria-labelledby="d-res">
        <h2 id="d-res" className="mb-3 font-display text-2xl">Worth reading</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {d.resources.map((r) => (
            <Link key={r.id} to={`/app/learn/${r.id}`} className="card block hover:border-lavender-200">
              <span className="chip">{RESOURCE_CATEGORY_LABELS[r.category]}</span>
              <p className="mt-2 font-medium">{r.title}</p>
              <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{r.summary}</p>
              <p className="mt-2 text-xs text-ink-faint">{r.sourceName}</p>
            </Link>
          ))}
          {!d.resources.length && <p className="text-sm text-ink-soft">No resources available yet.</p>}
        </div>
      </section>
    </div>
  );
}
