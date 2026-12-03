import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/theme';

interface BannerProps {
  message: string;
  tone?: 'error' | 'info' | 'success';
}

export function Banner({ message, tone = 'error' }: BannerProps) {
  return (
    <View
      style={[
        styles.banner,
        tone === 'error' && styles.error,
        tone === 'info' && styles.info,
        tone === 'success' && styles.success,
      ]}
    >
      <Text
        style={[
          styles.text,
          tone === 'error' && styles.errorText,
          tone === 'info' && styles.infoText,
          tone === 'success' && styles.successText,
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  error: { backgroundColor: colors.dangerSoft },
  info: { backgroundColor: colors.infoSoft },
  success: { backgroundColor: colors.successSoft },
  text: { fontSize: 13, lineHeight: 18 },
  errorText: { color: colors.danger },
  infoText: { color: colors.purpleDeep },
  successText: { color: colors.success },
});
