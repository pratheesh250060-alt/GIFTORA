import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { Occasion } from '../types';
import { reminderInstant } from './dates';
import { formatDisplayDate } from './format';

const CHANNEL_ID = 'giftora-reminders';

export async function configureNotifications(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  await ensureAndroidChannel();
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Occasion reminders',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#E7468A',
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelOccasionReminder(occasionId: string): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(occasionId);
  } catch {
    // Nothing was scheduled for this occasion.
  }
}

/**
 * Schedules a local notification for an occasion.
 * Returns a warning when the record should stay saved but no notification was scheduled.
 */
export async function syncOccasionReminder(occasion: Occasion): Promise<string | null> {
  if (Platform.OS === 'web') {
    return occasion.reminder_enabled
      ? 'Reminders are delivered by the Android app, not the web preview.'
      : null;
  }

  await cancelOccasionReminder(occasion.id);
  if (!occasion.reminder_enabled) {
    return null;
  }

  const when = reminderInstant(occasion.occasion_date, occasion.reminder_days_before);
  if (when.getTime() <= Date.now()) {
    return 'This reminder time has already passed, so no notification was scheduled.';
  }

  const allowed = await ensureNotificationPermission();
  if (!allowed) {
    return 'Notification permission was not granted. The occasion was saved, but the reminder was not scheduled.';
  }

  try {
    await ensureAndroidChannel();
    await Notifications.scheduleNotificationAsync({
      identifier: occasion.id,
      content: {
        title: 'GIFTORA reminder',
        body: `${occasion.name} for ${occasion.recipient_name} is on ${formatDisplayDate(occasion.occasion_date)}.`,
        sound: true,
        data: { occasionId: occasion.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
        channelId: CHANNEL_ID,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The reminder could not be scheduled.';
    return message;
  }

  return null;
}

