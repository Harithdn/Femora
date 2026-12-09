import { useState } from 'react';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, getErrorMessage } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, EmptyState, ErrorState, Notice, PageHeader, Pagination, Spinner, StatTile } from '../components/common/ui';
import CycleForm from '../components/tracking/CycleForm';
import CycleCalendar from '../components/tracking/CycleCalendar';
import { CycleLengthChart } from '../components/tracking/Charts';
import { formatDay } from '../utils/format';

const LIMIT = 10;

export default function CycleTracker() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch('/cycles', { page, limit: LIMIT });
  const all = useFetch('/cycles', { limit: 200 }); // full history for calendar and chart
  const [editing, setEditing] = useState(null); // null | 'new' | cycle
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = () => {
    reload();
    all.reload();
  };

  const save = async (payload) => {
    if (editing && editing !== 'new') await api.patch(`/cycles/${editing.id}`, payload);
    else await api.post('/cycles', payload);
    toast.success(editing === 'new' ? 'Period saved.' : 'Changes saved.');
    setEditing(null);
    refresh();
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/cycles/${deleting.id}`);
      toast.success('Period deleted.');
      setDeleting(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const stats = data?.stats;
  const cycles = all.data?.cycles ?? [];
  const chart = [...cycles].reverse().filter((c) => c.cycleLengthDays !== null).map((c) => ({ startDate: c.startDate, cycleLengthDays: c.cycleLengthDays }));

  return (
    <>
      <PageHeader
        title="Cycle Tracker"
        description="Record when your periods start and end. Cycle length is calculated only from the start dates you have recorded."
        actions={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} aria-hidden /> Log a period</button>}
      />

      {editing && (
        <section className="card mb-6" aria-labelledby="cycle-form-title">
          <h2 id="cycle-form-title" className="mb-4 font-medium">{editing === 'new' ? 'Log a period' : 'Edit period'}</h2>
          <CycleForm initial={editing === 'new' ? null : editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </section>
      )}

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Recorded periods" value={stats.recordedPeriods} />
            <StatTile label="Last cycle length" value={stats.lastCycleLengthDays ?? '—'} sub={stats.lastCycleLengthDays ? 'days' : 'needs two recorded starts'} />
            <StatTile label="Average cycle" value={stats.averageCycleLengthDays ?? '—'} sub={stats.averageCycleLengthDays ? `days (${stats.measuredCycles} cycles)` : 'not enough data yet'} />
            <StatTile label="Average period" value={stats.averagePeriodDays ?? '—'} sub={stats.averagePeriodDays ? 'days' : 'record end dates to see this'} />
          </div>

          {meta.total === 0 ? (
            <EmptyState icon={CalendarDays} title="No periods recorded yet" action={<button className="btn-primary" onClick={() => setEditing('new')}>Log your first period</button>}>
              Once you have recorded two period start dates we can show your first cycle length. Nothing is estimated until there is enough data.
            </EmptyState>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <CycleCalendar cycles={cycles} estimate={stats.estimate} />
              <div className="space-y-4">
                {stats.observations.length > 0 && (
                  <Notice title="Observations from your records">
                    {stats.observations.map((o) => <p key={o} className="mb-1">{o}</p>)}
                  </Notice>
                )}
                {stats.estimate && (
                  <Notice tone="calm" title="Estimate only">
                    Based on your last {stats.estimate.basedOnCycles} cycles, your next period might start between{' '}
                    <strong>{formatDay(stats.estimate.earliestDate)}</strong> and <strong>{formatDay(stats.estimate.latestDate)}</strong>. {stats.estimate.caveat}
                  </Notice>
                )}
                {chart.length > 0 && (
                  <div className="card">
                    <h2 className="mb-2 font-medium">Recorded cycle lengths</h2>
                    <CycleLengthChart data={chart} />
                  </div>
                )}
              </div>
            </div>
          )}

          {meta.total > 0 && (
            <section className="mt-8" aria-labelledby="history-title">
              <h2 id="history-title" className="mb-3 font-display text-2xl">History</h2>
              <ul className="space-y-2">
                {data.cycles.map((c) => (
                  <li key={c.id} className="card flex flex-wrap items-center justify-between gap-3 !p-4">
                    <div>
                      <p className="font-medium">
                        {formatDay(c.startDate)} {c.endDate ? `– ${formatDay(c.endDate)}` : <span className="chip ml-1">Ongoing / end not recorded</span>}
                      </p>
                      <p className="text-sm text-ink-soft">
                        {c.periodDays ? `${c.periodDays}-day period` : 'Period length unknown'}
                        {c.cycleLengthDays ? ` · ${c.cycleLengthDays}-day cycle` : ''}
                        {c.flow ? ` · ${c.flow} flow` : ''}
                        {c.cramps ? ` · cramps: ${c.cramps}` : ''}
                      </p>
                      {c.notes && <p className="mt-1 text-sm text-ink-faint">{c.notes}</p>}
                    </div>
                    <div className="flex gap-1">
                      <button className="btn-ghost !p-2" onClick={() => setEditing(c)} aria-label={`Edit period starting ${formatDay(c.startDate)}`}><Pencil size={16} /></button>
                      <button className="btn-ghost !p-2 text-rose-600" onClick={() => setDeleting(c)} aria-label={`Delete period starting ${formatDay(c.startDate)}`}><Trash2 size={16} /></button>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination page={page} limit={LIMIT} total={meta.total} onChange={setPage} />
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!deleting}
        danger
        busy={busy}
        title="Delete this period?"
        message={deleting ? `The period starting ${formatDay(deleting.startDate)} will be permanently removed and cycle lengths will be recalculated.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
