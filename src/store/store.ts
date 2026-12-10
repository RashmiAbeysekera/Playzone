import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';

/**
 * Central Redux store for PLAYZONE.
 * Feature reducers and RTK Query API slices will be registered here in subsequent phases.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
