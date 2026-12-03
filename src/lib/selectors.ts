import type { Gift, Occasion } from '../types';
import { daysUntil } from './dates';

export type GiftGroupMode = 'category' | 'recipient' | 'occasion';

export function groupGifts(gifts: Gift[], mode: GiftGroupMode): { title: string; data: Gift[] }[] {
  const groups = new Map<string, Gift[]>();
  for (const gift of gifts) {
    const title =
      mode === 'category'
        ? gift.category || 'Other'
        : mode === 'recipient'
          ? gift.recipient_name || 'Unknown recipient'
          : gift.occasion_name || 'No occasion';
    const items = groups.get(title) ?? [];
    items.push(gift);
    groups.set(title, items);
  }
  return Array.from(groups.entries())
    .map(([title, data]) => ({ title, data }))
    .sort((left, right) => left.title.localeCompare(right.title));
}

export function sortOccasions(occasions: Occasion[]): { upcoming: Occasion[]; earlier: Occasion[] } {
  const upcoming = occasions
    .filter((occasion) => daysUntil(occasion.occasion_date) >= 0)
    .sort((left, right) => left.occasion_date.localeCompare(right.occasion_date));
  const earlier = occasions
    .filter((occasion) => daysUntil(occasion.occasion_date) < 0)
    .sort((left, right) => right.occasion_date.localeCompare(left.occasion_date));
  return { upcoming, earlier };
}

export function recentGifts(gifts: Gift[], limit = 3): Gift[] {
  return [...gifts]
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .slice(0, limit);
}
