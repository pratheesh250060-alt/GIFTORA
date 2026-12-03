import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Gift } from '../types';
import { formatMoney, formatTimestamp } from '../lib/format';
import { colors, radii, shadow } from '../theme/theme';

interface GiftCardProps {
  gift: Gift;
  onTogglePurchased: (gift: Gift, purchased: boolean) => void;
  onEdit: (gift: Gift) => void;
  onDelete: (gift: Gift) => void;
  busy?: boolean;
}

export function GiftCard({ gift, onTogglePurchased, onEdit, onDelete, busy = false }: GiftCardProps) {
  return (
    <View style={[styles.card, gift.is_purchased && styles.purchased]}>
      <View style={styles.top}>
        <View style={styles.titleWrap}>
          <Text style={styles.name} numberOfLines={2}>
            {gift.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            For {gift.recipient_name}
          </Text>
        </View>
        <Text style={styles.price}>{formatMoney(gift.estimated_price)}</Text>
      </View>
      <View style={styles.chips}>
        <Text style={styles.chip}>{gift.category}</Text>
        <Text style={styles.chipAlt}>{gift.occasion_name || 'No occasion'}</Text>
      </View>
      <Text style={styles.date}>Added {formatTimestamp(gift.created_at)}</Text>
      <View style={styles.footer}>
        <View style={styles.switchRow}>
          <Switch
            value={gift.is_purchased}
            disabled={busy}
            onValueChange={(value) => onTogglePurchased(gift, value)}
            trackColor={{ false: colors.border, true: colors.pink }}
            thumbColor={colors.white}
          />
          <Text style={styles.status}>{gift.is_purchased ? 'Purchased' : 'Planned'}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityLabel={`Edit ${gift.name}`} onPress={() => onEdit(gift)} hitSlop={6} style={styles.iconButton}>
            <Ionicons name="create-outline" size={20} color={colors.purple} />
          </Pressable>
          <Pressable accessibilityLabel={`Delete ${gift.name}`} onPress={() => onDelete(gift)} hitSlop={6} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 14,
    gap: 8,
    ...shadow,
  },
  purchased: {
    borderWidth: 1,
    borderColor: colors.successSoft,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleWrap: { flex: 1, gap: 2 },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, lineHeight: 18, color: colors.muted },
  price: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.pinkDeep },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    overflow: 'hidden',
    backgroundColor: colors.purpleSoft,
    color: colors.purpleDeep,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipAlt: {
    overflow: 'hidden',
    backgroundColor: colors.pinkSoft,
    color: colors.pinkDeep,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  date: { fontSize: 12, lineHeight: 16, color: colors.muted },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  status: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.text },
  actions: { flexDirection: 'row', gap: 4 },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgTop,
  },
});
