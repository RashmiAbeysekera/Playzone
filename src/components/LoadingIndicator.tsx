import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface LoadingIndicatorProps {
  message?: string;
  fullScreen?: boolean;
}

/**
 * Reusable loading indicator used during session restoration and async actions.
 */
export function LoadingIndicator({ message, fullScreen = false }: LoadingIndicatorProps) {
  const { theme } = useTheme();
  const { colors, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.container,
        { padding: spacing.xl, gap: spacing.md },
        fullScreen && { flex: 1, backgroundColor: colors.background },
      ]}
    >
      <ActivityIndicator size="large" color={colors.accent} />
      {message ? (
        <Text style={[typography.bodySmall, styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
  },
});
