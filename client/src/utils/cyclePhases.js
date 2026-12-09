// Shared presentation constants for the four-phase cycle experience.
// Presentation palette; the server remains the source of phase dates and statuses.
export const PHASE_COLORS = {
  menstruation: '#F2C6D2',
  follicular: '#DDD5F0',
  ovulation: '#F8DDC8',
  luteal: '#D6E5D5',
};

export const PHASE_LABELS = {
  menstruation: 'Menstruation',
  follicular: 'Follicular',
  ovulation: 'Ovulation',
  luteal: 'Luteal',
};

export const PHASE_DESCRIPTIONS = {
  menstruation:
    'Menstruation is the shedding of the uterine lining. Dates shown here come from periods you recorded.',
  follicular:
    'The follicular phase follows menstruation while follicles develop. Dates are estimated from your cycle history.',
  ovulation:
    'This is the estimated ovulation window. The highlighted day is the estimated ovulation day — calendar calculations cannot confirm ovulation.',
  luteal:
    'The luteal phase follows the estimated ovulation window until the day before the next expected period. Dates are estimated.',
};

export const MOODS = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'energetic', label: 'Energetic', emoji: '⚡' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'anxious', label: 'Anxious', emoji: '😟' },
  { value: 'irritable', label: 'Irritable', emoji: '😤' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'stressed', label: 'Stressed', emoji: '😣' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'low-mood', label: 'Low mood', emoji: '🥺' },
];

export const MOOD_META = Object.fromEntries(MOODS.map((m) => [m.value, m]));

export const MOOD_COLORS = {
  happy: '#F8DDC8',
  energetic: '#F2C6D2',
  calm: '#D6E5D5',
  neutral: '#DDD5F0',
  anxious: '#A690B5',
  irritable: '#D99BAF',
  sad: '#B9ADCA',
  stressed: '#C7859A',
  tired: '#B18D77',
  'low-mood': '#8FA790',
};

export const PAIN_SEVERITY = (n) => {
  if (n <= 2) return 'Very mild';
  if (n <= 4) return 'Mild';
  if (n <= 6) return 'Moderate';
  if (n <= 8) return 'Severe';
  return 'Very severe';
};

export const PAIN_COLORS = ['#D6E5D5', '#D6E5D5', '#DDD5F0', '#DDD5F0', '#F8DDC8', '#F8DDC8', '#F2C6D2', '#F2C6D2', '#D99BAF', '#C7859A'];

export const FERTILITY_DISCLAIMER =
  'These dates are estimates based on your recorded menstrual history. They cannot confirm ovulation, predict an individual\u2019s chance of pregnancy, or be used as a contraceptive method. PCOS and irregular cycles can make calendar-based predictions particularly unreliable.';

export const FERTILITY_INSUFFICIENT_MESSAGE =
  'Your cycle history does not provide enough reliable information to estimate your fertile window. This can happen with irregular cycles, including those associated with PCOS.';

export const UNCERTAINTY_LABELS = {
  insufficient: 'Insufficient data',
  low: 'Lower uncertainty',
  medium: 'Moderate uncertainty',
  high: 'Higher uncertainty',
};
