import type { BudgetSummary, CategorySummary, Gift } from '../types';

export function summarizeBudget(totalBudget: number, gifts: Gift[]): BudgetSummary {
  const budget = Number.isFinite(totalBudget) ? totalBudget : 0;
  let purchasedSpending = 0;
  let plannedSpending = 0;
  let purchasedCount = 0;
  let plannedCount = 0;

  for (const gift of gifts) {
    const price = Number.isFinite(gift.estimated_price) ? gift.estimated_price : 0;
    if (gift.is_purchased) {
      purchasedSpending += price;
      purchasedCount += 1;
    } else {
      plannedSpending += price;
      plannedCount += 1;
    }
  }

  const estimatedSpending = purchasedSpending + plannedSpending;
  return {
    totalBudget: budget,
    estimatedSpending,
    purchasedSpending,
    plannedSpending,
    remaining: budget - estimatedSpending,
    plannedCount,
    purchasedCount,
  };
}

export function categorySummary(gifts: Gift[]): CategorySummary[] {
  const groups = new Map<string, CategorySummary>();
  for (const gift of gifts) {
    const category = gift.category || 'Other';
    const current = groups.get(category) ?? { category, count: 0, total: 0 };
    current.count += 1;
    current.total += Number.isFinite(gift.estimated_price) ? gift.estimated_price : 0;
    groups.set(category, current);
  }
  return Array.from(groups.values()).sort((left, right) => right.total - left.total);
}
