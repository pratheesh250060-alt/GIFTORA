import { mapDbError } from '../lib/errors';
import { parseGift } from '../lib/parsers';
import { supabase } from '../lib/supabase';
import type { Gift, GiftInput } from '../types';

function giftPayload(userId: string, input: GiftInput) {
  return {
    user_id: userId,
    name: input.name,
    recipient_name: input.recipientName,
    category: input.category,
    occasion_name: input.occasionName,
    estimated_price: input.estimatedPrice,
    is_purchased: input.isPurchased,
  };
}

export async function listGifts(userId: string): Promise<{ data: Gift[]; error: string | null }> {
  const { data, error } = await supabase
    .from('gifts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: mapDbError(error) };
  }
  return { data: (data ?? []).map((row) => parseGift(row)), error: null };
}

export async function createGift(
  userId: string,
  input: GiftInput,
): Promise<{ data: Gift | null; error: string | null }> {
  const { data, error } = await supabase.from('gifts').insert(giftPayload(userId, input)).select('*').single();
  if (error) {
    return { data: null, error: mapDbError(error) };
  }
  return { data: parseGift(data), error: null };
}

export async function updateGift(
  giftId: string,
  userId: string,
  input: GiftInput,
): Promise<{ data: Gift | null; error: string | null }> {
  const { data, error } = await supabase
    .from('gifts')
    .update(giftPayload(userId, input))
    .eq('id', giftId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) {
    return { data: null, error: mapDbError(error) };
  }
  return { data: parseGift(data), error: null };
}

export async function setGiftPurchased(
  giftId: string,
  userId: string,
  isPurchased: boolean,
): Promise<{ data: Gift | null; error: string | null }> {
  const { data, error } = await supabase
    .from('gifts')
    .update({ is_purchased: isPurchased })
    .eq('id', giftId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) {
    return { data: null, error: mapDbError(error) };
  }
  return { data: parseGift(data), error: null };
}

export async function deleteGift(giftId: string, userId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('gifts').delete().eq('id', giftId).eq('user_id', userId);
  return { error: error ? mapDbError(error) : null };
}
