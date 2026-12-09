import { PAIN_SEVERITY, PAIN_COLORS } from '../../utils/cyclePhases';

export default function PainIntensityMeter({ value, onChange, disabled = false }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="label">Menstrual pain intensity (1–10)</legend>
      <div className="grid grid-cols-10 gap-1" role="radiogroup" aria-label="Pain intensity from 1 to 10">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
          const selected = value === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`Pain ${n} of 10, ${PAIN_SEVERITY(n)}`}
              onClick={() => onChange(selected ? null : n)}
              className={`rounded-lg border py-2 text-sm font-medium transition ${
                selected ? 'text-ink ring-2 ring-ink ring-offset-1' : 'border-ink/15 bg-white text-ink-soft hover:border-ink/30'
              }`}
              style={selected ? { backgroundColor: PAIN_COLORS[n - 1], borderColor: PAIN_COLORS[n - 1] } : undefined}
            >
              {n}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink-soft" aria-live="polite">
        {value ? `${value} — ${PAIN_SEVERITY(value)}` : 'Select a value. 1–2 Very mild · 3–4 Mild · 5–6 Moderate · 7–8 Severe · 9–10 Very severe'}
      </p>
    </fieldset>
  );
}
