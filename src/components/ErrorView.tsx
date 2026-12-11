import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { AppButton } from './AppButton';

export interface ErrorViewProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  fullScreen?: boolean;
}

/**
 * Reusable error state with optional Retry button for failed API requests.
 */
export function ErrorView({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Retry',
  fullScreen = false,
}: ErrorViewProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  return (
    <View
      style={[
        { paddingVertical: spacing.lg },
        fullScreen && {
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          paddingHorizontal: spacing.xl,
        },
      ]}
      accessibilityRole="alert"
    >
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
              backgroundColor: colors.errorSurface,
              borderRadius: radii.pill,
              marginBottom: spacing.xs,
            },
          ]}
        >
          <Feather name="alert-triangle" size={22} color={colors.error} />
        </View>
        <Text style={[typography.subheading, styles.centeredText, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[typography.bodySmall, styles.centeredText, { color: colors.textSecondary }]}>
          {message}
        </Text>
        {onRetry ? (
          <AppButton
            title={retryLabel}
            leftIcon="refresh-cw"
            onPress={onRetry}
            style={{ marginTop: spacing.sm, minWidth: 140 }}
          />
        ) : null}
      </View>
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
