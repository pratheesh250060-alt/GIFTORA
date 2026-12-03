import type { Gift, GiftBudget, Occasion, Profile } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

function asNumber(value: unknown): number {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return value === 'true' || value === 't' || value === '1';
  }
  return false;
}

export function parseProfile(value: unknown): Profile {
  if (!isRecord(value)) {
    throw new Error('Profile data was incomplete.');
  }
  return {
    id: asString(value.id),
    full_name: asString(value.full_name),
    email: asString(value.email),
    created_at: asString(value.created_at),
    updated_at: asString(value.updated_at),
  };
}

export function parseGift(value: unknown): Gift {
  if (!isRecord(value)) {
    throw new Error('Gift data was incomplete.');
  }
  return {
    id: asString(value.id),
    user_id: asString(value.user_id),
    name: asString(value.name),
    recipient_name: asString(value.recipient_name),
    category: asString(value.category),
    occasion_name: asString(value.occasion_name),
    estimated_price: asNumber(value.estimated_price),
    is_purchased: asBoolean(value.is_purchased),
    created_at: asString(value.created_at),
    updated_at: asString(value.updated_at),
  };
}

export function parseOccasion(value: unknown): Occasion {
  if (!isRecord(value)) {
    throw new Error('Occasion data was incomplete.');
  }
  return {
    id: asString(value.id),
    user_id: asString(value.user_id),
    name: asString(value.name),
    recipient_name: asString(value.recipient_name),
    occasion_date: asString(value.occasion_date).slice(0, 10),
    description: asString(value.description),
    reminder_enabled: asBoolean(value.reminder_enabled),
    reminder_days_before: asNumber(value.reminder_days_before),
    created_at: asString(value.created_at),
    updated_at: asString(value.updated_at),
  };
}

export function parseBudget(value: unknown): GiftBudget {
  if (!isRecord(value)) {
    throw new Error('Budget data was incomplete.');
  }
  return {
    id: asString(value.id),
    user_id: asString(value.user_id),
    total_budget: asNumber(value.total_budget),
    created_at: asString(value.created_at),
    updated_at: asString(value.updated_at),
  };
}
