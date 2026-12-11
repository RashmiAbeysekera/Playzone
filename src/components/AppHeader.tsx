import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface AppHeaderProps {
  title: string;
  brandLabel?: string;
  rightIcon?: FeatherIconName;
  onRightPress?: () => void;
  rightAccessibilityLabel?: string;
}

/**
 * Reusable branded header bar with optional PLAYZONE pill badge and 48 dp action button.
 */
export function AppHeader({
  title,
  brandLabel = 'PLAYZONE',
  rightIcon,
  onRightPress,
  rightAccessibilityLabel = 'Open action',
}: AppHeaderProps) {
  const { theme } = useTheme();
  const { colors, spacing, radii, layout, typography } = theme;

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          borderBottomColor: colors.border,
          backgroundColor: colors.background,
          gap: spacing.md,
        },
      ]}
    >
      <View style={[styles.brandGroup, { gap: spacing.xs }]}>
        {brandLabel ? (
          <View
            style={[
              styles.brandBadge,
              {
                backgroundColor: colors.accent,
                paddingHorizontal: spacing.md,
                borderRadius: radii.pill,
                gap: spacing.xs,
              },
            ]}
          >
            <Feather name="activity" size={14} color={colors.onAccent} />
            <Text
              style={[
                typography.caption,
                { color: colors.onAccent, letterSpacing: 1.3 },
              ]}
            >
              {brandLabel}
            </Text>
          </View>
        ) : null}
        <Text numberOfLines={1} style={[typography.subheading, { color: colors.text }]}>
          {title}
        </Text>
      </View>

      {rightIcon && onRightPress ? (
        <Pressable
          onPress={onRightPress}
          accessibilityRole="button"
          accessibilityLabel={rightAccessibilityLabel}
          style={({ pressed }) => [
            styles.rightButton,
            {
              width: layout.minTouchTarget,
              height: layout.minTouchTarget,
              borderRadius: radii.pill,
              backgroundColor: pressed ? colors.elevatedSurface : colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name={rightIcon} size={20} color={colors.text} />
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
    borderBottomWidth: 1,
  },
  brandGroup: {
    flex: 1,
  },
  brandBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rightButton: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
