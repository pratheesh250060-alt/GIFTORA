import { mapDbError } from '../lib/errors';
import { parseOccasion } from '../lib/parsers';
import { supabase } from '../lib/supabase';
import type { Occasion, OccasionInput } from '../types';

function occasionPayload(userId: string, input: OccasionInput) {
  return {
    user_id: userId,
    name: input.name,
    recipient_name: input.recipientName,
    occasion_date: input.occasionDate,
    description: input.description,
    reminder_enabled: input.reminderEnabled,
    reminder_days_before: input.reminderDaysBefore,
  };
}

export async function listOccasions(
  userId: string,
): Promise<{ data: Occasion[]; error: string | null }> {
  const { data, error } = await supabase
    .from('occasions')
    .select('*')
    .eq('user_id', userId)
    .order('occasion_date', { ascending: true });

  if (error) {
    return { data: [], error: mapDbError(error) };
  }
  return { data: (data ?? []).map((row) => parseOccasion(row)), error: null };
}

export async function createOccasion(
  userId: string,
  input: OccasionInput,
): Promise<{ data: Occasion | null; error: string | null }> {
  const { data, error } = await supabase
    .from('occasions')
    .insert(occasionPayload(userId, input))
    .select('*')
    .single();
  if (error) {
    return { data: null, error: mapDbError(error) };
  }
  return { data: parseOccasion(data), error: null };
}

export async function updateOccasion(
  occasionId: string,
  userId: string,
  input: OccasionInput,
): Promise<{ data: Occasion | null; error: string | null }> {
  const { data, error } = await supabase
    .from('occasions')
    .update(occasionPayload(userId, input))
    .eq('id', occasionId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) {
    return { data: null, error: mapDbError(error) };
  }
  return { data: parseOccasion(data), error: null };
}

export async function deleteOccasion(
  occasionId: string,
  userId: string,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('occasions').delete().eq('id', occasionId).eq('user_id', userId);
  return { error: error ? mapDbError(error) : null };
}
