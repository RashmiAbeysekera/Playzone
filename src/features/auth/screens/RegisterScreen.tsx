import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../components/AppButton';
import { ErrorMessage } from '../../../components/ErrorMessage';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { AuthStackScreenProps } from '../../../types/navigation';
import { clearAuthError, registerUser } from '../authSlice';
import { registerSchema, type RegisterFormValues } from '../authValidation';
import { AuthInput } from '../components/AuthInput';
import { AuthScreenContainer } from '../components/AuthScreenContainer';

/**
 * Registration screen submitting to DummyJSON's simulated `/users/add` endpoint.
 * After simulated registration, redirects back to the Login screen.
 */
export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = async (values: RegisterFormValues) => {
    dispatch(clearAuthError());
    const action = await dispatch(
      registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
    );

    if (registerUser.fulfilled.match(action)) {
      navigation.navigate('Login', {
        prefilledEmail: action.payload.email,
        registrationSuccess: true,
      });
    }
  };

  const handleNavigateToLogin = () => {
    dispatch(clearAuthError());
    navigation.goBack();
  };

  return (
    <AuthScreenContainer
      title="Create account"
      subtitle="Join PLAYZONE to follow teams, fixtures, and live sports updates."
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <AppButton
            title="Sign in"
            variant="ghost"
            onPress={handleNavigateToLogin}
            disabled={isLoading}
          />
        </View>
      }
    >
      <ErrorMessage message={error} />

      <AuthInput
        control={control}
        name="fullName"
        label="Full name"
        placeholder="Alex Morgan"
        leftIcon="user"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        editable={!isLoading}
      />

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
        placeholder="At least 6 characters"
        leftIcon="lock"
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        editable={!isLoading}
      />

      <AuthInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        placeholder="Re-enter your password"
        leftIcon="shield"
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        editable={!isLoading}
      />

      <Text style={styles.disclaimer}>
        Note: Registration uses DummyJSON&apos;s simulated /users/add endpoint and does not persist
        a permanent account on the server.
      </Text>

      <AppButton
        title="Register"
        leftIcon="user-plus"
        loading={isLoading}
        onPress={handleSubmit(onSubmit)}
        style={styles.submitButton}
      />
    </AuthScreenContainer>
  );
}

const styles = StyleSheet.create({
  disclaimer: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
