import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

/**
 * Reusable section title bar with optional subtitle and trailing action link.
 */
export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const { theme } = useTheme();
  const { colors, layout, spacing, typography } = theme;

  return (
    <View style={[styles.container, { gap: spacing.md }]}>
      <View style={styles.textGroup}>
        <Text style={[typography.subheading, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [
            styles.actionButton,
            {
              minHeight: layout.minTouchTarget,
              paddingHorizontal: spacing.sm,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Text style={[typography.label, { color: colors.accent }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  actionButton: {
    justifyContent: 'center',
  },
});
