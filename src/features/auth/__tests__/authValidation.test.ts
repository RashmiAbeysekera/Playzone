import { configureStore } from '@reduxjs/toolkit';

import { mockAsyncStorageMap, mockSecureStoreMap } from '../../../../jest.setup';
import authReducer, {
  loginUser,
  logoutUser,
  restoreSession,
} from '../authSlice';
import { loginSchema, registerSchema } from '../authValidation';
import * as authService from '../services/authService';

describe('Authentication validation & session storage', () => {
  describe('loginSchema', () => {
    it('accepts a valid trimmed email and non-empty password', () => {
      const result = loginSchema.safeParse({
        email: '  player@example.com  ',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('player@example.com');
      }
    });

    it('rejects an invalid email format', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Please enter a valid email address.');
      }
    });

    it('rejects a missing password', () => {
      const result = loginSchema.safeParse({
        email: 'player@example.com',
        password: '',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Password is required.');
      }
    });
  });

  describe('registerSchema', () => {
    it('accepts valid registration inputs when passwords match', () => {
      const result = registerSchema.safeParse({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });

      expect(result.success).toBe(true);
    });

    it('rejects short passwords and mismatched confirm passwords', () => {
      const shortPassword = registerSchema.safeParse({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        password: '123',
        confirmPassword: '123',
      });
      expect(shortPassword.success).toBe(false);

      const mismatch = registerSchema.safeParse({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        password: 'password123',
        confirmPassword: 'differentPassword',
      });
      expect(mismatch.success).toBe(false);
      if (!mismatch.success) {
        expect(mismatch.error.issues[0]?.message).toBe('Passwords do not match.');
        expect(mismatch.error.issues[0]?.path).toEqual(['confirmPassword']);
      }
    });
  });

  describe('authSlice SecureStore integration', () => {
    it('stores token only in SecureStore on login and clears it on logout', async () => {
      const loginSpy = jest.spyOn(authService, 'loginWithEmail').mockResolvedValue({
        accessToken: 'secure-jwt-token',
        user: {
          id: 1,
          username: 'alexm',
          email: 'alex@example.com',
          firstName: 'Alex',
          lastName: 'Morgan',
          fullName: 'Alex Morgan',
        },
      });

      const store = configureStore({ reducer: { auth: authReducer } });
      await store.dispatch(
        loginUser({ email: 'alex@example.com', password: 'password123' })
      );

      expect(store.getState().auth.isAuthenticated).toBe(true);
      expect(store.getState().auth.user?.fullName).toBe('Alex Morgan');
      expect(mockSecureStoreMap.get('playzone_access_token')).toBe('secure-jwt-token');

      for (const [key, value] of mockAsyncStorageMap.entries()) {
        expect(key).not.toContain('token');
        expect(value).not.toContain('secure-jwt-token');
      }

      await store.dispatch(logoutUser());
      expect(store.getState().auth.isAuthenticated).toBe(false);
      expect(store.getState().auth.user).toBeNull();
      expect(mockSecureStoreMap.has('playzone_access_token')).toBe(false);

      loginSpy.mockRestore();
    });

    it('restores cached profile offline when SecureStore token exists, and clears expired tokens', async () => {
      mockSecureStoreMap.set('playzone_access_token', 'valid-token');
      mockAsyncStorageMap.set(
        'playzone_auth_profile_v1',
        JSON.stringify({
          id: 1,
          username: 'alexm',
          email: 'alex@example.com',
          firstName: 'Alex',
          lastName: 'Morgan',
          fullName: 'Alex Morgan',
        })
      );

      const fetchUserSpy = jest
        .spyOn(authService, 'fetchCurrentUser')
        .mockRejectedValueOnce(new TypeError('Network request failed'));

      const offlineStore = configureStore({ reducer: { auth: authReducer } });
      await offlineStore.dispatch(restoreSession());

      expect(offlineStore.getState().auth.isAuthenticated).toBe(true);
      expect(offlineStore.getState().auth.user?.fullName).toBe('Alex Morgan');
      expect(mockSecureStoreMap.has('playzone_access_token')).toBe(true);

      fetchUserSpy.mockRejectedValueOnce(new authService.SessionExpiredError());
      const expiredStore = configureStore({ reducer: { auth: authReducer } });
      await expiredStore.dispatch(restoreSession());

      expect(expiredStore.getState().auth.isAuthenticated).toBe(false);
      expect(mockSecureStoreMap.has('playzone_access_token')).toBe(false);

      fetchUserSpy.mockRestore();
    });
  });
});
