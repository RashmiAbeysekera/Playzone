import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { AppButton } from './AppButton';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface EmptyStateProps {
  icon?: FeatherIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Reusable empty-state placeholder for searches or lists with zero results.
 */
export function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.xl,
          gap: spacing.sm,
        },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.elevatedSurface,
            borderRadius: radii.pill,
            marginBottom: spacing.xs,
          },
        ]}
      >
        <Feather name={icon} size={22} color={colors.textSecondary} />
      </View>
      <Text style={[typography.subheading, styles.centeredText, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[typography.bodySmall, styles.centeredText, { color: colors.textSecondary }]}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <AppButton
          title={actionLabel}
          variant="secondary"
          onPress={onAction}
          style={{ marginTop: spacing.sm }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
});
