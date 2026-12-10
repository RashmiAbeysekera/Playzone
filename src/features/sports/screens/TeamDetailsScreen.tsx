import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../theme/colors';
import { radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { HomeStackScreenProps } from '../../../types/navigation';

/**
 * Day 1 Team Details placeholder screen.
 * Receives strictly `teamId` via route params so full team details can be fetched by ID in Day 2.
 */
export function TeamDetailsScreen({ route }: HomeStackScreenProps<'TeamDetails'>) {
  const { teamId } = route.params;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Feather name="shield" size={18} color={colors.onAccent} />
            <Text style={styles.badgeText}>TEAM ID: {teamId}</Text>
          </View>
          <Text style={styles.title}>Team Details</Text>
          <Text style={styles.body}>
            This route receives only the typed team ID parameter ({teamId}). Full squad info,
            stadium metadata, and offline caching will be wired up in Days 2 and 3.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  badgeText: {
    ...typography.caption,
    color: colors.onAccent,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  body: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
