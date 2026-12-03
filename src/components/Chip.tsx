import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii } from '../theme/theme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: {
    backgroundColor: colors.pinkSoft,
    borderColor: colors.pink,
  },
  label: {
    fontSize: 13,
    lineHeight: 16,
    color: colors.muted,
    fontWeight: '600',
  },
  selectedLabel: {
    color: colors.pinkDeep,
  },
});
