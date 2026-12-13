export const mockAsyncStorageMap = new Map<string, string>();
export const mockSecureStoreMap = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn(async (key: string, value: string) => {
      mockAsyncStorageMap.set(key, value);
    }),
    getItem: jest.fn(async (key: string) =>
      mockAsyncStorageMap.has(key) ? (mockAsyncStorageMap.get(key) ?? null) : null
    ),
    removeItem: jest.fn(async (key: string) => {
      mockAsyncStorageMap.delete(key);
    }),
    clear: jest.fn(async () => {
      mockAsyncStorageMap.clear();
    }),
  },
}));

jest.mock('expo-secure-store', () => ({
  __esModule: true,
  isAvailableAsync: jest.fn(async () => true),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStoreMap.set(key, value);
  }),
  getItemAsync: jest.fn(async (key: string) =>
    mockSecureStoreMap.has(key) ? (mockSecureStoreMap.get(key) ?? null) : null
  ),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStoreMap.delete(key);
  }),
}));

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    fetch: jest.fn(async () => ({
      isConnected: true,
      isInternetReachable: true,
    })),
    addEventListener: jest.fn(() => jest.fn()),
  },
}));

beforeEach(() => {
  mockAsyncStorageMap.clear();
  mockSecureStoreMap.clear();
  jest.clearAllMocks();
});
