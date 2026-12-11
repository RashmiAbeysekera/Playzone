import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

/**
 * Tri-state connectivity status distinguishing undetermined startup checks
 * from verified connected and disconnected states.
 */
export type NetworkStatus = 'unknown' | 'connected' | 'disconnected';

/**
 * Derives connectivity from both `isConnected` and `isInternetReachable`.
 * A device connected to Wi-Fi with `isInternetReachable === false` is treated
 * as disconnected so offline mode engages accurately.
 */
export function deriveNetworkStatus(state: NetInfoState): NetworkStatus {
  if (state.isConnected === false || state.isInternetReachable === false) {
    return 'disconnected';
  }

  if (state.isConnected === null && state.isInternetReachable === null) {
    return 'unknown';
  }

  return 'connected';
}

/**
 * Fetches the current network status once (used during startup hydration).
 */
export async function fetchNetworkStatus(): Promise<NetworkStatus> {
  try {
    const state = await NetInfo.fetch();
    return deriveNetworkStatus(state);
  } catch {
    return 'unknown';
  }
}

/**
 * Subscribes to centralized NetInfo connectivity updates.
 * Returns an unsubscribe callback.
 */
export function subscribeToNetworkStatus(
  listener: (status: NetworkStatus) => void
): () => void {
  return NetInfo.addEventListener((state) => {
    listener(deriveNetworkStatus(state));
  });
}
