import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../components/AppButton';
import { ErrorMessage } from '../../../components/ErrorMessage';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme/ThemeProvider';
import type { AuthStackScreenProps } from '../../../types/navigation';
import { clearAuthError, loginUser } from '../authSlice';
import { loginSchema, type LoginFormValues } from '../authValidation';
import { AuthInput } from '../components/AuthInput';
import { AuthScreenContainer } from '../components/AuthScreenContainer';

/**
 * Login screen backed by DummyJSON authentication.
 * Automatically adapts to the user's persisted dark/light theme.
 */
export function LoginScreen({ navigation, route }: AuthStackScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  const prefilledEmail = route.params?.prefilledEmail ?? '';
  const registrationSuccess = route.params?.registrationSuccess ?? false;

  const { control, handleSubmit, setValue } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: prefilledEmail,
      password: '',
    },
  });

  useEffect(() => {
    if (prefilledEmail) {
      setValue('email', prefilledEmail);
    }
  }, [prefilledEmail, setValue]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = async (values: LoginFormValues) => {
    dispatch(clearAuthError());
    await dispatch(loginUser(values));
  };

  const handleNavigateToRegister = () => {
    dispatch(clearAuthError());
    navigation.navigate('Register');
  };

  return (
    <AuthScreenContainer
      title="Welcome back"
      subtitle="Sign in with your email and password to access PLAYZONE."
      footer={
        <View style={styles.footerRow}>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            New to PLAYZONE?
          </Text>
          <AppButton
            title="Create an account"
            variant="ghost"
            onPress={handleNavigateToRegister}
            disabled={isLoading}
          />
        </View>
      }
    >
      {registrationSuccess ? (
        <View
          style={[
            styles.infoBanner,
            {
              backgroundColor: colors.accentMuted,
              borderColor: colors.accent,
              borderRadius: radii.md,
              padding: spacing.md,
              gap: spacing.sm,
            },
          ]}
          accessibilityRole="text"
        >
          <Feather name="check-circle" size={18} color={colors.accent} style={styles.infoIcon} />
          <Text style={[typography.caption, styles.infoText, { color: colors.text }]}>
            Simulated registration succeeded. Note: DummyJSON does not persist new users, so sign
            in with an existing DummyJSON user email.
          </Text>
        </View>
      ) : null}

      <ErrorMessage message={error} />

      <AuthInput
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        leftIcon="mail"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        editable={!isLoading}
      />

      <AuthInput
        control={control}
        name="password"
        label="Password"
        placeholder="Enter your password"
        leftIcon="lock"
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        textContentType="password"
        editable={!isLoading}
      />

      <AppButton
        title="Sign In"
        leftIcon="log-in"
        loading={isLoading}
        onPress={handleSubmit(onSubmit)}
        style={{ marginTop: spacing.xs }}
      />
    </AuthScreenContainer>
  );
}

const styles = StyleSheet.create({
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoText: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});
