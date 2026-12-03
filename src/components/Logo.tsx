import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradient } from '../theme/theme';

export function Logo({ size = 96 }: { size?: number }) {
  const boxWidth = size * 0.46;
  const boxHeight = size * 0.36;
  const ribbon = Math.max(4, size * 0.055);

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: -1 }}>
          <View
            style={{
              width: size * 0.15,
              height: size * 0.1,
              borderTopLeftRadius: size,
              borderTopRightRadius: size,
              backgroundColor: '#FFE3F0',
              transform: [{ rotate: '-20deg' }],
              marginRight: size * 0.015,
            }}
          />
          <View
            style={{
              width: size * 0.09,
              height: size * 0.09,
              borderRadius: size,
              backgroundColor: '#FFFFFF',
            }}
          />
          <View
            style={{
              width: size * 0.15,
              height: size * 0.1,
              borderTopLeftRadius: size,
              borderTopRightRadius: size,
              backgroundColor: '#EDE4FF',
              transform: [{ rotate: '20deg' }],
              marginLeft: size * 0.015,
            }}
          />
        </View>
        <View
          style={{
            width: boxWidth,
            height: boxHeight,
            borderRadius: size * 0.08,
            backgroundColor: '#FFFFFF',
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              position: 'absolute',
              left: boxWidth / 2 - ribbon / 2,
              width: ribbon,
              top: 0,
              bottom: 0,
              backgroundColor: '#7C3AED',
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: boxHeight * 0.34,
              height: ribbon,
              left: 0,
              right: 0,
              backgroundColor: '#E7468A',
            }}
          />
        </View>
      </View>
    </LinearGradient>
  );
}
