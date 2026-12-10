import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import { sportsApi } from '../features/sports/sportsApi';

/**
 * Central Redux store for PLAYZONE.
 * Combines authentication state with the RTK Query sports API slice and middleware.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
