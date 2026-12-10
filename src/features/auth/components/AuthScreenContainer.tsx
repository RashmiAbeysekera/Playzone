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

import { colors } from '../../../theme/colors';
import { layout, radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';

export interface AuthScreenContainerProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Shared responsive, keyboard-aware container for Login and Register screens.
 * Keeps PLAYZONE branding, safe-area padding, and scroll behavior consistent.
 */
export function AuthScreenContainer({
  title,
  subtitle,
  children,
  footer,
}: AuthScreenContainerProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.brandSection}>
              <View style={styles.brandBadge}>
                <Feather name="activity" size={20} color={colors.onAccent} />
                <Text style={styles.brandName}>PLAYZONE</Text>
              </View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <View style={styles.card}>{children}</View>

            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingVertical: spacing.xxl,
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxFormWidth,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  brandSection: {
    gap: spacing.sm,
  },
  brandBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    marginBottom: spacing.xs,
  },
  brandName: {
    ...typography.label,
    color: colors.onAccent,
    letterSpacing: 1.5,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.base,
  },
  footer: {
    alignItems: 'center',
  },
});
