import Feather from '@expo/vector-icons/Feather';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

/**
 * Reusable search bar enforcing a 48 dp touch target and dynamic theme tokens.
 */
export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  placeholder = 'Search teams...',
  accessibilityLabel = 'Search teams',
}: SearchBarProps) {
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          minHeight: layout.minTouchTarget,
          backgroundColor: colors.surface,
          borderColor: isFocused ? colors.accent : colors.border,
          borderRadius: radii.md,
          paddingLeft: spacing.md,
          paddingRight: spacing.xs,
        },
      ]}
    >
      <Feather
        name="search"
        size={18}
        color={isFocused ? colors.text : colors.textSecondary}
        style={{ marginRight: spacing.sm }}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.accent}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.input,
          typography.body,
          {
            minHeight: layout.minTouchTarget,
            color: colors.text,
            paddingVertical: spacing.sm,
          },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={[
            styles.clearButton,
            { width: layout.minTouchTarget, height: layout.minTouchTarget },
          ]}
        >
          <Feather name="x" size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
