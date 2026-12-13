import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from '../../services/secureStorage';
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
} from '../../services/storage';
import type {
  AuthState,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  SimulatedRegistrationResult,
} from '../../types/auth';
import {
  SessionExpiredError,
  fetchCurrentUser,
  loginWithEmail,
  registerUser as registerUserApi,
} from './services/authService';

const AUTH_PROFILE_CACHE_KEY = 'playzone_auth_profile_v1';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isRestoringSession: true,
  isLoading: false,
  error: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

/**
 * Restores a persisted session on application startup using Expo SecureStore.
 * - Online: validates the SecureStore token against DummyJSON `/auth/me` and refreshes cached profile.
 * - Invalid/expired token: clears SecureStore + cached profile and returns to Login.
 * - Offline with a valid SecureStore token: restores cached display profile so offline-first
 *   features remain accessible without internet (tokens are never stored in AsyncStorage).
 */
export const restoreSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const token = await getAccessToken();
    if (!token) {
      await removeStorageItem(AUTH_PROFILE_CACHE_KEY);
      return null;
    }

    try {
      const user = await fetchCurrentUser(token);
      await setStorageItem<AuthUser>(AUTH_PROFILE_CACHE_KEY, user);
      return user;
    } catch (error) {
      if (error instanceof SessionExpiredError) {
        await Promise.all([
          clearAccessToken(),
          removeStorageItem(AUTH_PROFILE_CACHE_KEY),
        ]);
        return null;
      }

      // Network unreachable: fall back to non-sensitive display profile while token remains in SecureStore.
      return getStorageItem<AuthUser>(AUTH_PROFILE_CACHE_KEY);
    }
  }
);

/**
 * Authenticates the user against DummyJSON and stores the access token in SecureStore.
 */
export const loginUser = createAsyncThunk<
  AuthUser,
  LoginCredentials,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const result = await loginWithEmail(credentials);
    await Promise.all([
      saveAccessToken(result.accessToken),
      setStorageItem<AuthUser>(AUTH_PROFILE_CACHE_KEY, result.user),
    ]);
    return result.user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Sign in failed. Please try again.'));
  }
});

/**
 * Submits simulated registration to DummyJSON `/users/add`.
 * Does not create an active session; the UI redirects the user to Login on success.
 */
export const registerUser = createAsyncThunk<
  SimulatedRegistrationResult,
  RegisterPayload,
  { rejectValue: string }
>('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    return await registerUserApi(payload);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Registration failed. Please try again.'));
  }
});

/**
 * Clears the stored token from SecureStore, clears cached display profile,
 * and resets authentication state.
 */
export const logoutUser = createAsyncThunk<void>('auth/logoutUser', async () => {
  await Promise.all([
    clearAccessToken(),
    removeStorageItem(AUTH_PROFILE_CACHE_KEY),
  ]);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isRestoringSession = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoringSession = false;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoringSession = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Sign in failed. Please try again.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Registration failed. Please try again.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
