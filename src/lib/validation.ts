import { GIFT_CATEGORIES, REMINDER_DAYS } from '../constants/options';
import type { Gift, GiftInput, Occasion, OccasionInput } from '../types';
import { isValidDateKey } from './dates';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return 'Enter your name (at least 2 characters).';
  }
  if (trimmed.length > 80) {
    return 'Name must be 80 characters or fewer.';
  }
  return null;
}

export function validateLogin(email: string, password: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateSignUp(
  name: string,
  email: string,
  password: string,
  confirm: string,
): Record<string, string> {
  const errors = validateLogin(email, password);
  const nameError = validateName(name);
  if (nameError) {
    errors.name = nameError;
  }
  if (password !== confirm) {
    errors.confirm = 'Passwords do not match.';
  }
  return errors;
}

export function parsePrice(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const price = Number(trimmed);
  if (!Number.isFinite(price) || price < 0 || price > 99_999_999.99) {
    return null;
  }
  return price;
}

export function validateGift(input: {
  name: string;
  recipientName: string;
  category: string;
  occasionName: string;
  price: string;
  isPurchased: boolean;
}): { errors: Record<string, string>; value: GiftInput | null } {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const recipientName = input.recipientName.trim();
  const occasionName = input.occasionName.trim();
  const price = parsePrice(input.price);

  if (name.length < 1 || name.length > 80) {
    errors.name = 'Enter a gift name up to 80 characters.';
  }
  if (recipientName.length < 1 || recipientName.length > 80) {
    errors.recipientName = 'Enter the recipient’s name up to 80 characters.';
  }
  if (!(GIFT_CATEGORIES as readonly string[]).includes(input.category)) {
    errors.category = 'Choose a category.';
  }
  if (occasionName.length > 80) {
    errors.occasionName = 'Occasion must be 80 characters or fewer.';
  }
  if (price === null) {
    errors.price = 'Enter a price of 0 or more, with up to 2 decimal places.';
  }

  if (Object.keys(errors).length > 0 || price === null) {
    return { errors, value: null };
  }

  return {
    errors,
    value: {
      name,
      recipientName,
      category: input.category,
      occasionName,
      estimatedPrice: price,
      isPurchased: input.isPurchased,
    },
  };
}

export function validateOccasion(input: {
  name: string;
  recipientName: string;
  occasionDate: string;
  description: string;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
}): { errors: Record<string, string>; value: OccasionInput | null } {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const recipientName = input.recipientName.trim();
  const description = input.description.trim();

  if (name.length < 1 || name.length > 80) {
    errors.name = 'Enter an occasion name up to 80 characters.';
  }
  if (recipientName.length < 1 || recipientName.length > 80) {
    errors.recipientName = 'Enter the recipient’s name up to 80 characters.';
  }
  if (!isValidDateKey(input.occasionDate)) {
    errors.occasionDate = 'Choose a valid occasion date.';
  }
  if (description.length > 280) {
    errors.description = 'Description must be 280 characters or fewer.';
  }
  if (!(REMINDER_DAYS as readonly number[]).includes(input.reminderDaysBefore)) {
    errors.reminderDaysBefore = 'Choose a reminder preference.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }

  return {
    errors,
    value: {
      name,
      recipientName,
      occasionDate: input.occasionDate,
      description,
      reminderEnabled: input.reminderEnabled,
      reminderDaysBefore: input.reminderDaysBefore,
    },
  };
}

export function validateBudget(value: string): { error: string | null; amount: number | null } {
  const amount = parsePrice(value);
  if (amount === null) {
    return { error: 'Enter a budget of 0 or more, with up to 2 decimal places.', amount: null };
  }
  return { error: null, amount };
}

export function isDuplicateGift(gifts: Gift[], input: GiftInput, ignoreId?: string): boolean {
  const name = input.name.trim().toLowerCase();
  const recipient = input.recipientName.trim().toLowerCase();
  const occasion = input.occasionName.trim().toLowerCase();
  return gifts.some(
    (gift) =>
      gift.id !== ignoreId &&
      gift.name.trim().toLowerCase() === name &&
      gift.recipient_name.trim().toLowerCase() === recipient &&
      gift.occasion_name.trim().toLowerCase() === occasion,
  );
}

export function isDuplicateOccasion(
  occasions: Occasion[],
  input: OccasionInput,
  ignoreId?: string,
): boolean {
  const name = input.name.trim().toLowerCase();
  const recipient = input.recipientName.trim().toLowerCase();
  return occasions.some(
    (occasion) =>
      occasion.id !== ignoreId &&
      occasion.name.trim().toLowerCase() === name &&
      occasion.recipient_name.trim().toLowerCase() === recipient &&
      occasion.occasion_date === input.occasionDate,
  );
}
