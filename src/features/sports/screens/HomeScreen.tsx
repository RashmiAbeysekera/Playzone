import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../components/AppButton';
import { useAppSelector } from '../../../store/hooks';
import { colors } from '../../../theme/colors';
import { radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { HomeStackScreenProps } from '../../../types/navigation';

const SAMPLE_TEAM_ID = '133604';

/**
 * Day 1 Home placeholder screen.
 * Displays the authenticated user's name and verifies strongly typed navigation
 * to TeamDetails using only a teamId route parameter.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeMain'>) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <Feather name="award" size={20} color={colors.accent} />
            <Text style={styles.eyebrow}>PLAYZONE SPORTS HUB</Text>
          </View>
          <Text style={styles.greeting}>
            Welcome, {user?.fullName ?? 'Athlete'}
          </Text>
          <Text style={styles.subtitle}>
            Your authenticated session is active and protected by Expo SecureStore. Live sports
            leagues, teams, and fixtures will be integrated in Day 2.
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Navigation Preview</Text>
          <Text style={styles.sectionBody}>
            Inspect the Home to Team Details stack route passing only a typed team ID parameter.
          </Text>
          <AppButton
            title="Open Sample Team Details"
            leftIcon="arrow-right"
            onPress={() => navigation.navigate('TeamDetails', { teamId: SAMPLE_TEAM_ID })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 1.2,
  },
  greeting: {
    ...typography.heading,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  sectionBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
