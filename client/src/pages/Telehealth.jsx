import { ExternalLink, Stethoscope } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorState, Notice, PageHeader, Spinner } from '../components/common/ui';
import { formatDay } from '../utils/format';

export default function Telehealth() {
  const { data, loading, error, reload } = useFetch('/telehealth/providers');
  return (
    <>
      <PageHeader title="Telehealth" description="Links to external healthcare services. PCOS Care does not provide consultations or book appointments itself." />
      <div className="mb-6">
        <Notice title="External services">
          Everything on this page is run by independent third parties. Clicking “Book or consult” opens the provider’s own website, where booking, payment, privacy and care are governed by that provider’s terms. No appointment is made until you complete booking there.
        </Notice>
      </div>
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && !data.configured && (
        <EmptyState icon={Stethoscope} title="No telehealth providers are configured yet">
          This installation has no verified providers. An administrator can add them once their details and booking links have been checked. In the meantime, a GP or local health service can help you with diagnosis and treatment.
        </EmptyState>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.providers.map((p) => (
          <article key={p.id} className="card">
            <span className="chip">External service · verified {formatDay(p.lastVerifiedAt)}</span>
            <h2 className="mt-2 font-medium">{p.name}</h2>
            <p className="text-sm text-ink-faint">{p.specialty}</p>
            <p className="mt-2 text-sm text-ink-soft">{p.description}</p>
            <a className="btn-primary mt-4" href={p.bookingUrl} target="_blank" rel="noopener noreferrer">
              Book or consult on provider’s site <ExternalLink size={14} aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
