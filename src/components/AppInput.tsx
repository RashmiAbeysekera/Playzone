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

import { colors } from '../theme/colors';
import { layout, radii, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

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
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.accent
      : colors.border;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputContainer, { borderColor }]}>
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={18}
            color={error ? colors.error : isFocused ? colors.text : colors.textSecondary}
            style={styles.leftIcon}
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
          style={[styles.input, style]}
          {...rest}
        />
        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    ...typography.label,
    color: colors.text,
  },
  inputContainer: {
    minHeight: layout.minTouchTarget,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
  },
  rightElement: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: 2,
  },
});
