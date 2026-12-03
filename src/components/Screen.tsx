import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type RefreshControlProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/theme';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  padded?: boolean;
}

export function Screen({ children, scroll = false, refreshControl, padded = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + 12;

  if (scroll) {
    return (
      <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={styles.flex}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop }, padded && styles.padded]}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={[styles.flex, { paddingTop }, padded && styles.padded]}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: 20 },
  scroll: { paddingBottom: 32, gap: 16 },
});
