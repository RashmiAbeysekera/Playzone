import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import appJson from '../../../../app.json';
import { AppButton } from '../../../components/AppButton';
import { OfflineBanner } from '../../../components/OfflineBanner';
import { SectionHeader } from '../../../components/SectionHeader';
import { ThemeToggle } from '../../../components/ThemeToggle';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme/ThemeProvider';
import { logoutUser } from '../../auth/authSlice';
import { toggleThemeMode } from '../themeSlice';

/**
 * Profile & settings screen showing the authenticated user's session details,
 * persistent dark/light theme toggle, application info, and sign-out action.
 */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteCount = useAppSelector((state) => state.favourites.ids.length);
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  const initials =
    [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() ||
    null;

  const handleToggleTheme = () => {
    dispatch(toggleThemeMode());
  };

  const handleLogout = () => {
    void dispatch(logoutUser());
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom']}
    >
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{
          padding: spacing.xl,
          gap: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.xl,
              gap: spacing.xs,
            },
          ]}
        >
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.accent,
                borderRadius: radii.pill,
                marginBottom: spacing.sm,
              },
            ]}
          >
            {initials ? (
              <Text style={[typography.subheading, { color: colors.onAccent }]}>
                {initials}
              </Text>
            ) : (
              <Feather name="user" size={28} color={colors.onAccent} />
            )}
          </View>
          <Text style={[typography.heading, styles.centeredText, { color: colors.text }]}>
            {user?.fullName ?? 'PLAYZONE User'}
          </Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            @{user?.username ?? 'member'}
          </Text>
          {user?.email ? (
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              {user.email}
            </Text>
          ) : null}
          <View
            style={[
              styles.statsPill,
              {
                backgroundColor: colors.accentMuted,
                borderColor: colors.accent,
                borderRadius: radii.pill,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs,
                marginTop: spacing.sm,
                gap: spacing.xs,
              },
            ]}
          >
            <Feather name="heart" size={14} color={colors.accent} />
            <Text style={[typography.caption, { color: colors.text }]}>
              {favouriteCount} {favouriteCount === 1 ? 'Saved Club' : 'Saved Clubs'}
            </Text>
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <SectionHeader
            title="Appearance"
            subtitle="Theme preference is saved locally across restarts and sign-outs"
          />
          <ThemeToggle onToggle={handleToggleTheme} />
        </View>

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.xl,
              gap: spacing.sm,
            },
          ]}
        >
          <SectionHeader title="Application Details" />
          <View style={styles.metaRow}>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              App
            </Text>
            <Text style={[typography.label, { color: colors.text }]}>
              {appJson.expo.name} v{appJson.expo.version}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Student Index
            </Text>
            <Text style={[typography.label, { color: colors.text }]}>
              234004E
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Session Storage
            </Text>
            <Text style={[typography.label, { color: colors.text }]}>
              Expo SecureStore
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Offline Cache
            </Text>
            <Text style={[typography.label, { color: colors.text }]}>
              AsyncStorage + NetInfo
            </Text>
          </View>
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
  },
  profileCard: {
    borderWidth: 1,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  statsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  infoCard: {
    borderWidth: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
