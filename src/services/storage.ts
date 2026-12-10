import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Non-sensitive persistence wrapper around AsyncStorage.
 *
 * Used for application preferences and offline cache (Days 3-4).
 * NEVER store authentication tokens, passwords, or secrets here; use secureStorage.ts instead.
 */

export async function setStorageItem<T>(key: string, value: T): Promise<void> {
  const serialized = JSON.stringify(value);
  await AsyncStorage.setItem(key, serialized);
}

export async function getStorageItem<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function removeStorageItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
