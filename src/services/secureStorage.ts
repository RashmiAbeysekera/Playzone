import * as SecureStore from 'expo-secure-store';

/**
 * SecureStore key for the authenticated access token.
 * Expo SecureStore keys only permit alphanumeric characters, '.', '-', and '_'.
 */
const ACCESS_TOKEN_KEY = 'playzone_access_token';

/**
 * Checks whether Expo SecureStore is supported on the current runtime
 * (iOS Keychain / Android EncryptedSharedPreferences). Returns false on web.
 * Tokens are never persisted to AsyncStorage as a fallback.
 */
async function isSecureStoreSupported(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

/**
 * Stores the authentication access token in encrypted device storage.
 */
export async function saveAccessToken(token: string): Promise<void> {
  if (!(await isSecureStoreSupported())) {
    return;
  }
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

/**
 * Retrieves the stored authentication access token, or null if absent/unavailable.
 */
export async function getAccessToken(): Promise<string | null> {
  if (!(await isSecureStoreSupported())) {
    return null;
  }
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Removes the stored authentication access token on logout or invalid session.
 */
export async function clearAccessToken(): Promise<void> {
  if (!(await isSecureStoreSupported())) {
    return;
  }
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    // Ignore deletion errors if the key is already absent.
  }
}
