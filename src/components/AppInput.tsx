import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps, ReactNode } from 'react';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export type AppInputIconName = ComponentProps<typeof Feather>['name'];

export interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  leftIcon?: AppInputIconName;
  rightElement?: ReactNode;
}

/**
 * Reusable themed text input with label, Feather icon slot, focus/error states,
 * and minimum 48 dp interactive height.
 */
export function AppInput({
  label,
  error,
  leftIcon,
  rightElement,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.accent
      : colors.border;

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          {
            minHeight: layout.minTouchTarget,
            backgroundColor: colors.elevatedSurface,
            borderColor,
            borderRadius: radii.md,
            paddingLeft: spacing.md,
            paddingRight: spacing.xs,
          },
        ]}
      >
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={18}
            color={error ? colors.error : isFocused ? colors.text : colors.textSecondary}
            style={{ marginRight: spacing.sm }}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            typography.body,
            {
              minHeight: layout.minTouchTarget,
              color: colors.text,
              paddingVertical: spacing.sm,
              paddingRight: spacing.sm,
            },
            style,
          ]}
          {...rest}
        />
        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.error, marginTop: 2 }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
  },
  rightElement: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
