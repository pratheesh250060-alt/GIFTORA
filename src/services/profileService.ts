import type { User } from '@supabase/supabase-js';
import { mapDbError } from '../lib/errors';
import { parseProfile } from '../lib/parsers';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

export async function loadOrCreateProfile(
  user: User,
): Promise<{ data: Profile | null; error: string | null }> {
  const existing = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (existing.error) {
    return { data: null, error: mapDbError(existing.error) };
  }
  if (existing.data) {
    return { data: parseProfile(existing.data), error: null };
  }

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '';
  const fullName = metadataName || user.email?.split('@')[0] || 'Friend';
  const inserted = await supabase
    .from('profiles')
    .insert({ id: user.id, full_name: fullName, email: user.email ?? '' })
    .select('*')
    .single();

  if (inserted.error) {
    return { data: null, error: mapDbError(inserted.error) };
  }

  const budget = await supabase.from('gift_budgets').insert({ user_id: user.id, total_budget: 0 });
  if (budget.error && budget.error.code !== '23505') {
    return { data: parseProfile(inserted.data), error: mapDbError(budget.error) };
  }

  return { data: parseProfile(inserted.data), error: null };
}

export async function updateProfileName(
  userId: string,
  fullName: string,
): Promise<{ data: Profile | null; error: string | null }> {
  const updated = await supabase
    .from('profiles')
    .update({ full_name: fullName })
    .eq('id', userId)
    .select('*')
    .single();

  if (updated.error) {
    return { data: null, error: mapDbError(updated.error) };
  }

  const authUpdate = await supabase.auth.updateUser({ data: { full_name: fullName } });
  if (authUpdate.error) {
    return { data: parseProfile(updated.data), error: authUpdate.error.message };
  }

  return { data: parseProfile(updated.data), error: null };
}
