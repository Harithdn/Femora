import { MOODS } from '../../utils/cyclePhases';

export default function MoodSelector({ value, onChange, disabled = false }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="label">How did you feel?</legend>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Mood">
        {MOODS.map((m) => {
          const selected = value === m.value;
          return (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${m.label} mood`}
              onClick={() => onChange(selected ? null : m.value)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-xs transition ${
                selected
                  ? 'border-lavender-600 bg-lavender-50 font-medium text-lavender-700 ring-1 ring-lavender-600'
                  : 'border-ink/15 bg-white text-ink-soft hover:border-lavender-200 hover:bg-lavender-50'
              }`}
            >
              <span className="text-xl leading-none" aria-hidden>{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
      {value && <p className="mt-2 text-xs text-ink-soft">Selected: {MOODS.find((m) => m.value === value)?.label}</p>}
    </fieldset>
  );
}
