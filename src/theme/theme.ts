import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  pink: '#E7468A',
  pinkDeep: '#C2256A',
  purple: '#7C3AED',
  purpleDeep: '#5B21B6',
  pinkSoft: '#FFE3F0',
  purpleSoft: '#EDE4FF',
  bgTop: '#FFF5FA',
  bgBottom: '#F4EEFF',
  card: '#FFFFFF',
  text: '#2A2140',
  muted: '#6F6784',
  border: '#F0E6F0',
  success: '#0F9F6E',
  successSoft: '#E5F8F0',
  warning: '#C2410C',
  warningSoft: '#FFF1E8',
  danger: '#DC2626',
  dangerSoft: '#FDECEC',
  infoSoft: '#F3EEFF',
  white: '#FFFFFF',
  overlay: 'rgba(42, 33, 64, 0.45)',
};

export const gradient = [colors.pink, colors.purple] as const;

export const text = {
  caption: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  } satisfies TextStyle,
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  } satisfies TextStyle,
  label: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.text,
  } satisfies TextStyle,
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.text,
  } satisfies TextStyle,
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: colors.text,
  } satisfies TextStyle,
  screen: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    color: colors.text,
  } satisfies TextStyle,
};

export const shadow: ViewStyle = {
  shadowColor: '#5B21B6',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 16,
  elevation: 3,
};

export const radii = {
  input: 14,
  card: 20,
  modal: 24,
  pill: 999,
};
