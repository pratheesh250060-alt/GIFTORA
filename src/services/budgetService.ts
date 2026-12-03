import { mapDbError } from '../lib/errors';
import { parseBudget } from '../lib/parsers';
import { supabase } from '../lib/supabase';
import type { GiftBudget } from '../types';

export async function getBudget(userId: string): Promise<{ data: GiftBudget | null; error: string | null }> {
  const existing = await supabase.from('gift_budgets').select('*').eq('user_id', userId).maybeSingle();
  if (existing.error) {
    return { data: null, error: mapDbError(existing.error) };
  }
  if (existing.data) {
    return { data: parseBudget(existing.data), error: null };
  }

  const inserted = await supabase
    .from('gift_budgets')
    .insert({ user_id: userId, total_budget: 0 })
    .select('*')
    .single();
  if (inserted.error) {
    return { data: null, error: mapDbError(inserted.error) };
  }
  return { data: parseBudget(inserted.data), error: null };
}

export async function setBudget(
  userId: string,
  totalBudget: number,
): Promise<{ data: GiftBudget | null; error: string | null }> {
  const existing = await getBudget(userId);
  if (existing.error || !existing.data) {
    return { data: null, error: existing.error ?? 'Budget could not be loaded.' };
  }

  const updated = await supabase
    .from('gift_budgets')
    .update({ total_budget: totalBudget })
    .eq('id', existing.data.id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (updated.error) {
    return { data: null, error: mapDbError(updated.error) };
  }
  return { data: parseBudget(updated.data), error: null };
}
