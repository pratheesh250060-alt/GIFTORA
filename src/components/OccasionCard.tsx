import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Occasion } from '../types';
import { daysLabel, formatDisplayDate, reminderLabel } from '../lib/format';
import { fromDateKey } from '../lib/dates';
import { colors, radii, shadow } from '../theme/theme';

interface OccasionCardProps {
  occasion: Occasion;
  onPress?: () => void;
  onEdit?: (occasion: Occasion) => void;
  onDelete?: (occasion: Occasion) => void;
}

export function OccasionCard({ occasion, onPress, onEdit, onDelete }: OccasionCardProps) {
  const date = fromDateKey(occasion.occasion_date);
  const month = date.toLocaleDateString('en-IN', { month: 'short' });
  const content = (
    <View style={styles.card}>
      <View style={styles.dateBadge}>
        <Text style={styles.month}>{month}</Text>
        <Text style={styles.day}>{date.getDate()}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {occasion.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {occasion.recipient_name} Â· {formatDisplayDate(occasion.occasion_date)}
        </Text>
        <Text style={styles.when}>{daysLabel(occasion.occasion_date)}</Text>
        <View style={styles.reminderRow}>
          <Ionicons
            name={occasion.reminder_enabled ? 'notifications' : 'notifications-off-outline'}
            size={14}
            color={occasion.reminder_enabled ? colors.purple : colors.muted}
          />
          <Text style={styles.reminder}>
            {reminderLabel(occasion.reminder_enabled, occasion.reminder_days_before)}
          </Text>
        </View>
        <Text style={styles.description} numberOfLines={3}>
          {occasion.description || 'No description yet'}
        </Text>
        {onEdit || onDelete ? (
          <View style={styles.actions}>
            {onEdit ? (
              <Pressable accessibilityLabel={`Edit ${occasion.name}`} onPress={() => onEdit(occasion)} style={styles.iconButton}>
                <Ionicons name="create-outline" size={20} color={colors.purple} />
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable accessibilityLabel={`Delete ${occasion.name}`} onPress={() => onDelete(occasion)} style={styles.iconButton}>
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    ...shadow,
  },
  dateBadge: {
    width: 58,
    borderRadius: 16,
    backgroundColor: colors.pinkSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  month: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: colors.pinkDeep, textTransform: 'uppercase' },
  day: { fontSize: 22, lineHeight: 26, fontWeight: '800', color: colors.pinkDeep },
  body: { flex: 1, gap: 3 },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, lineHeight: 18, color: colors.muted },
  when: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.purple },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  reminder: { flex: 1, fontSize: 12, lineHeight: 16, color: colors.muted },
  description: { fontSize: 13, lineHeight: 18, color: colors.text, marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 4, marginTop: 4 },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgTop,
  },
});
