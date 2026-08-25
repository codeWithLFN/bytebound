import { GlassView } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export type GlassCardProps = ViewProps & {
  /** Corner radius in px */
  radius?: number;
  /** Enables the interactive (touch-reactive) glass effect on iOS 26+ */
  interactive?: boolean;
};

/**
 * A modern "liquid glass" surface.
 * - iOS 26+: native GlassView from expo-glass-effect
 * - Android: real blur via expo-blur
 * - Web / older devices: translucent fallback
 */
export function GlassCard({
  children,
  style,
  radius = 24,
  interactive = false,
  ...rest
}: GlassCardProps) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  if (Platform.OS === 'ios') {
    return (
      <GlassView
        glassEffectStyle="regular"
        isInteractive={interactive}
        style={[{ borderRadius: radius, overflow: 'hidden' }, style]}
        {...rest}>
        {children}
      </GlassView>
    );
  }

  if (Platform.OS === 'android') {
    return (
      <BlurView
        intensity={isDark ? 50 : 70}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.fallback,
          {
            borderRadius: radius,
            backgroundColor: isDark ? 'rgba(30,32,36,0.55)' : 'rgba(255,255,255,0.55)',
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.6)',
          },
          style,
        ]}
        {...rest}>
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          borderRadius: radius,
          backgroundColor: isDark ? 'rgba(38,41,46,0.72)' : 'rgba(255,255,255,0.66)',
          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
        },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});