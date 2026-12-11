import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface ErrorMessageProps {
  message?: string | null;
}

/**
 * Reusable alert banner for API or form-level error messages.
 */
export function ErrorMessage({ message }: ErrorMessageProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  if (!message) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.errorSurface,
          borderColor: colors.error,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.md,
          gap: spacing.sm,
        },
      ]}
      accessibilityRole="alert"
    >
      <Feather name="alert-circle" size={18} color={colors.error} style={styles.icon} />
      <Text style={[typography.bodySmall, styles.text, { color: colors.error }]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  icon: {
    flexShrink: 0,
  },
  text: {
    flex: 1,
  },
});
