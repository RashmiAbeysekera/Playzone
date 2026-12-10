import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { colors } from '../../../theme/colors';
import { radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import { logoutUser } from '../../auth/authSlice';

/**
 * Profile & settings screen showing the authenticated user's details
 * and providing secure logout via SecureStore cleanup.
 */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const handleLogout = () => {
    void dispatch(logoutUser());
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Feather name="user" size={28} color={colors.onAccent} />
          </View>
          <Text style={styles.name}>{user?.fullName ?? 'PLAYZONE User'}</Text>
          <Text style={styles.meta}>@{user?.username ?? 'member'}</Text>
          <Text style={styles.meta}>{user?.email ?? ''}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Session & Appearance</Text>
          <Text style={styles.sectionBody}>
            Authentication tokens are stored exclusively in Expo SecureStore. Persistent dark/light
            theme switching will be added in Day 4.
          </Text>
          <Text style={styles.indexTag}>Student Index: 234004E</Text>
        </View>

        <AppButton
          title="Sign Out"
          leftIcon="log-out"
          variant="primary"
          onPress={handleLogout}
        />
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
  profileCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  meta: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  sectionBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  indexTag: {
    ...typography.caption,
    color: colors.text,
    marginTop: spacing.xs,
  },
});
