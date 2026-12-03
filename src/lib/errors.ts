export function mapDbError(error: { message?: string; code?: string }): string {
  if (error.code === '23505' || (error.message ?? '').toLowerCase().includes('duplicate key')) {
    return 'This looks like a duplicate. Change the name, recipient, or date and try again.';
  }
  if (error.code === '23514') {
    return 'Some values are not allowed. Check the form and try again.';
  }
  const message = error.message ?? 'Something went wrong. Please try again.';
  const lower = message.toLowerCase();
  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'You can only change your own records.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('fetch')) {
    return 'Network error. Check your connection and try again.';
  }
  return message;
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    const code = 'code' in error && typeof error.code === 'string' ? error.code : undefined;
    return mapDbError({ message: error.message, code });
  }
  return 'Something went wrong. Please try again.';
}

export function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login') || lower.includes('invalid credentials')) {
    return 'Email or password is incorrect.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirm your email before signing in.';
  }
  if (lower.includes('already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Sign in instead.';
  }
  if (lower.includes('password') && lower.includes('at least')) {
    return 'Password must be at least 6 characters.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('fetch')) {
    return 'Network error. Check your connection and try again.';
  }
  if (lower.includes('rate limit')) {
    return 'Too many attempts. Wait a moment and try again.';
  }
  return message;
}
