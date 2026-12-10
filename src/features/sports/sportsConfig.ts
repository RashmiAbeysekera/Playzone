/**
 * Centralized configuration for TheSportsDB v1 API.
 *
 * Free tier note:
 * TheSportsDB permanently disabled the legacy public key "3" (HTTP 403).
 * Key "123" is the official free educational/testing key for v1 endpoints.
 */
export const SPORTS_API_BASE_URL = 'https://www.thesportsdb.com/api/v1/json';
export const SPORTS_API_KEY = '123';
export const SPORTS_API_ROOT = `${SPORTS_API_BASE_URL}/${SPORTS_API_KEY}`;
