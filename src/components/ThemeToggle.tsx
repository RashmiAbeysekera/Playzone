import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface ThemeToggleProps {
  onToggle: () => void;
}

/**
 * Accessible dark/light theme toggle control backed by the active theme context.
 */
export function ThemeToggle({ onToggle }: ThemeToggleProps) {
  const { theme, isDark } = useTheme();
  const { colors, spacing, radii, layout, typography } = theme;

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      accessibilityHint="Toggles between PLAYZONE dark and light themes"
      accessibilityState={{ checked: isDark }}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: layout.minTouchTarget,
          backgroundColor: pressed ? colors.elevatedSurface : colors.surface,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: colors.accentMuted,
            borderRadius: radii.pill,
          },
        ]}
      >
        <Feather name={isDark ? 'moon' : 'sun'} size={18} color={colors.accent} />
      </View>

      <View style={styles.textGroup}>
        <Text style={[typography.label, { color: colors.text }]}>
          Dark Mode
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {isDark ? 'Dark palette active (#0B0B0D)' : 'Light palette active (#FFFFFF)'}
        </Text>
      </View>

      <Switch
        value={isDark}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={colors.onAccent}
        ios_backgroundColor={colors.border}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
});
