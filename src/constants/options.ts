export const GIFT_CATEGORIES = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Holiday',
  'Baby',
  'Graduation',
  'Just Because',
  'Other',
] as const;

export const REMINDER_OPTIONS = [
  { label: 'Same day', days: 0 },
  { label: '1 day before', days: 1 },
  { label: '3 days before', days: 3 },
  { label: '1 week before', days: 7 },
] as const;

export const REMINDER_DAYS = REMINDER_OPTIONS.map((option) => option.days);
