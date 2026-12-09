// Shared presentation constants for the four-phase cycle experience.
// Phase colours match the server engine (server/services/phaseService.js).
export const PHASE_COLORS = {
  menstruation: '#F4A6B7',
  follicular: '#B8A5E8',
  ovulation: '#F4CD79',
  luteal: '#91C9B5',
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
  happy: '#F4CD79',
  energetic: '#F4A6B7',
  calm: '#91C9B5',
  neutral: '#B8A5E8',
  anxious: '#7c65b8',
  irritable: '#b5566a',
  sad: '#4b6fa3',
  stressed: '#9f4658',
  tired: '#8a6f5a',
  'low-mood': '#5f8a69',
};

export const PAIN_SEVERITY = (n) => {
  if (n <= 2) return 'Very mild';
  if (n <= 4) return 'Mild';
  if (n <= 6) return 'Moderate';
  if (n <= 8) return 'Severe';
  return 'Very severe';
};

export const PAIN_COLORS = ['#91C9B5', '#91C9B5', '#B8A5E8', '#B8A5E8', '#F4CD79', '#F4CD79', '#F4A6B7', '#F4A6B7', '#b5566a', '#9f4658'];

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
