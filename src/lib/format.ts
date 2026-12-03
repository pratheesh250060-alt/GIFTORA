import { daysUntil, fromDateKey } from './dates';

export function formatMoney(value: number): string {
  const amount = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `â‚¹${amount.toFixed(2)}`;
  }
}

export function formatDisplayDate(dateKey: string): string {
  const date = fromDateKey(dateKey);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysLabel(dateKey: string): string {
  const days = daysUntil(dateKey);
  if (days === 0) {
    return 'Today';
  }
  if (days === 1) {
    return 'Tomorrow';
  }
  if (days > 1) {
    return `In ${days} days`;
  }
  if (days === -1) {
    return 'Yesterday';
  }
  return `${Math.abs(days)} days ago`;
}

export function reminderLabel(enabled: boolean, days: number): string {
  if (!enabled) {
    return 'No reminder';
  }
  if (days === 0) {
    return 'Reminds on the day at 9:00 AM';
  }
  if (days === 1) {
    return 'Reminds 1 day before at 9:00 AM';
  }
  return `Reminds ${days} days before at 9:00 AM`;
}

