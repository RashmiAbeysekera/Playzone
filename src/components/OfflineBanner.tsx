import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '../store/hooks';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

/**
 * Displays a persistent status banner across main screens whenever NetInfo
 * reports that the device is disconnected from the internet.
 */
export function OfflineBanner() {
  const networkStatus = useAppSelector((state) => state.offline.networkStatus);

  if (networkStatus !== 'disconnected') {
    return null;
  }

  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Feather name="wifi-off" size={16} color={colors.onAccent} style={styles.icon} />
      <Text style={styles.text}>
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
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  icon: {
    flexShrink: 0,
  },
  text: {
    flexShrink: 1,
    ...typography.caption,
    color: colors.onAccent,
  },
});
