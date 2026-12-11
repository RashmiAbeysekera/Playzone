import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../../theme/ThemeProvider';

export interface AuthScreenContainerProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Shared responsive, keyboard-aware container for Login and Register screens.
 * Dynamically adapts to the active PLAYZONE dark or light theme.
 */
export function AuthScreenContainer({
  title,
  subtitle,
  children,
  footer,
}: AuthScreenContainerProps) {
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: layout.screenPaddingHorizontal,
              paddingVertical: spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.inner, { maxWidth: layout.maxFormWidth, gap: spacing.xl }]}>
            <View style={{ gap: spacing.sm }}>
              <View
                style={[
                  styles.brandBadge,
                  {
                    gap: spacing.sm,
                    backgroundColor: colors.accent,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.xs,
                    borderRadius: radii.pill,
                    marginBottom: spacing.xs,
                  },
                ]}
              >
                <Feather name="activity" size={20} color={colors.onAccent} />
                <Text
                  style={[
                    typography.label,
                    { color: colors.onAccent, letterSpacing: 1.5 },
                  ]}
                >
                  PLAYZONE
                </Text>
              </View>
              <Text style={[typography.heading, { color: colors.text }]}>{title}</Text>
              <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
                {subtitle}
              </Text>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  padding: spacing.xl,
                  gap: spacing.base,
                },
              ]}
            >
              {children}
            </View>

            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  brandBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  card: {
    borderWidth: 1,
  },
  footer: {
    alignItems: 'center',
  },
});
