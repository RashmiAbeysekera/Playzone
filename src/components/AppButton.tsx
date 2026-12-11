import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: FeatherIconName;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Reusable accessible button enforcing a minimum 48 dp touch target
 * and dynamic PLAYZONE theme tokens.
 */
export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;
  const isDisabled = disabled || loading;

  const textColor =
    variant === 'primary'
      ? colors.onAccent
      : variant === 'ghost'
        ? colors.textSecondary
        : colors.text;

  const getContainerColors = (pressed: boolean): ViewStyle => {
    if (variant === 'primary') {
      return { backgroundColor: pressed ? colors.accentPressed : colors.accent };
    }
    if (variant === 'secondary') {
      return {
        backgroundColor: pressed ? colors.elevatedSurface : colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      };
    }
    if (variant === 'outline') {
      return {
        backgroundColor: pressed ? colors.surface : 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      };
    }
    return {
      backgroundColor: 'transparent',
      paddingHorizontal: spacing.sm,
      opacity: pressed ? 0.75 : 1,
    };
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: layout.minTouchTarget,
          borderRadius: radii.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          gap: spacing.sm,
        },
        getContainerColors(pressed && !isDisabled),
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {leftIcon ? <Feather name={leftIcon} size={18} color={textColor} /> : null}
          <Text style={[typography.button, { color: textColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
});
