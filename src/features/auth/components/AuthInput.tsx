import Feather from '@expo/vector-icons/Feather';
import React, { useState } from 'react';
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { Pressable, StyleSheet } from 'react-native';

import { AppInput, type AppInputProps } from '../../../components/AppInput';
import { useTheme } from '../../../theme/ThemeProvider';

export interface AuthInputProps<TFieldValues extends FieldValues>
  extends Omit<AppInputProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  isPassword?: boolean;
}

/**
 * React Hook Form field wrapper around AppInput.
 * Centralizes form binding, validation error display, and password visibility toggling.
 */
export function AuthInput<TFieldValues extends FieldValues>({
  control,
  name,
  isPassword = false,
  ...inputProps
}: AuthInputProps<TFieldValues>) {
  const { theme } = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const toggleButton = isPassword ? (
    <Pressable
      onPress={() => setIsPasswordVisible((previous) => !previous)}
      accessibilityRole="button"
      accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
      hitSlop={4}
      style={[
        styles.toggleButton,
        {
          width: theme.layout.minTouchTarget,
          height: theme.layout.minTouchTarget,
        },
      ]}
    >
      <Feather
        name={isPasswordVisible ? 'eye-off' : 'eye'}
        size={18}
        color={theme.colors.textSecondary}
      />
    </Pressable>
  ) : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <AppInput
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          secureTextEntry={isPassword && !isPasswordVisible}
          rightElement={toggleButton}
          {...inputProps}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
