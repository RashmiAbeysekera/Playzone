import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from '../../services/secureStorage';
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
 * Missing, invalid, or expired tokens transition cleanly back to the signed-out state.
 */
export const restoreSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const token = await getAccessToken();
    if (!token) {
      return null;
    }

    try {
      return await fetchCurrentUser(token);
    } catch (error) {
      if (error instanceof SessionExpiredError) {
        await clearAccessToken();
      }
      return null;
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
    await saveAccessToken(result.accessToken);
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
 * Clears the stored token from SecureStore and resets authentication state.
 */
export const logoutUser = createAsyncThunk<void>('auth/logoutUser', async () => {
  await clearAccessToken();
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
