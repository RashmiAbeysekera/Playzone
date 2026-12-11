import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Displays a persistent status banner across main screens whenever NetInfo
 * reports that the device is disconnected from the internet.
 */
export function OfflineBanner() {
  const networkStatus = useAppSelector((state) => state.offline.networkStatus);
  const { theme } = useTheme();
  const { colors, spacing, typography } = theme;

  if (networkStatus !== 'disconnected') {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.accent,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.sm,
          gap: spacing.sm,
        },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Feather name="wifi-off" size={16} color={colors.onAccent} style={styles.icon} />
      <Text style={[typography.caption, styles.text, { color: colors.onAccent }]}>
        You&apos;re offline – Showing previously saved sports data.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    flexShrink: 0,
  },
  text: {
    flexShrink: 1,
  },
});
