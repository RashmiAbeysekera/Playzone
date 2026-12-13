# PLAYZONE

Mobile sports discovery application developed for **IN3210 – Mobile Applications Development** (Student Index: **234004E**).

## Problem and Purpose

Sports fans often browse leagues, club profiles, and favourite teams on mobile connections that drop or become unstable while commuting. **PLAYZONE** solves this by combining real-time sports discovery from TheSportsDB with an **offline-first architecture** so previously loaded leagues, team lists, team details, and user favourites remain accessible without an internet connection, alongside a **persistent dark/light theme** bonus feature.

## Features

- **Authentication & Session Security:** Email + password login and validated registration backed by DummyJSON, with JWT access tokens stored exclusively in `Expo SecureStore`.
- **Sports & League Discovery:** Browse featured leagues, switch leagues dynamically, filter clubs instantaneously by name/country/stadium, or run a global club search against TheSportsDB.
- **Team Details & Squad Profiles:** Open any club using strictly its `teamId` route parameter to inspect stadium, country, sport, league, club overview, and squad personnel.
- **Persistent Favourites:** Add or remove favourite clubs from Home or Team Details, view and manage all saved teams in the Favourites tab, and retain favourites across app restarts and offline launches.
- **Offline-First Support (Mandatory Twist):**
  - Real-time connectivity monitoring via `@react-native-community/netinfo` (checking both `isConnected` and `isInternetReachable`).
  - Automatic caching of leagues, the latest loaded team list (with timestamp), per-league teams, and individual team details/squads in `AsyncStorage`.
  - Persistent `OfflineBanner` across main screens when offline.
  - Automatic refresh when connectivity transitions from offline to online, plus non-destructive pull-to-refresh.
- **Persistent Dark Mode (Bonus Feature):** Instant dark/light theme toggle on the Profile screen using a centralized `ThemeProvider` and `AsyncStorage` persistence that survives app restarts and sign-outs.

## Technologies Used

- **Framework:** Expo (`~58.1.2`), React Native (`0.88.2`), React (`19.3.0`)
- **Language:** TypeScript (`~6.0.3`, `strict: true`)
- **Navigation:** React Navigation v7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`)
- **State & Data Fetching:** Redux Toolkit (`@reduxjs/toolkit`), RTK Query, React Redux
- **Validation & Forms:** React Hook Form, Zod (`@hookform/resolvers`)
- **Storage & Connectivity:** `expo-secure-store`, `@react-native-async-storage/async-storage`, `@react-native-community/netinfo`
- **Icons:** `@expo/vector-icons` (`Feather`)
- **Testing & Quality:** Jest (`jest-expo`), ESLint (`eslint-config-expo`), TypeScript (`tsc --noEmit`)

## API Information

| Service | Base URL | Purpose | Key / Auth |
| :--- | :--- | :--- | :--- |
| **DummyJSON** | `https://dummyjson.com` | User login (`/users/filter`, `/auth/login`), session validation (`/auth/me`), simulated registration (`/users/add`) | Free public API (Bearer JWT) |
| **TheSportsDB v1** | `https://www.thesportsdb.com/api/v1/json/123` | Leagues (`all_leagues.php`), league teams (`lookup_all_teams.php`), team search (`searchteams.php`), team details (`lookupteam.php`), squad (`lookup_all_players.php`) | Free educational test key `123` |

## Authentication Implementation

1. **Validation:** Shared Zod rules in `src/features/auth/authValidation.ts` validate email format, password presence/length, and confirm-password matching via React Hook Form.
2. **Login Flow:** `authService.ts` resolves the entered email to a DummyJSON `username` (`GET /users/filter?key=email&value=...`), posts `{ username, password }` to `POST /auth/login`, saves the returned `accessToken` in `Expo SecureStore` (`src/services/secureStorage.ts`), and caches only the non-sensitive `AuthUser` display profile in `AsyncStorage` so offline restarts can display the user's name.
3. **Registration Flow:** Submits to DummyJSON's simulated `POST /users/add` endpoint and redirects the user back to Login.
4. **Startup & Logout:** `restoreSession()` verifies the `SecureStore` token against `GET /auth/me` when online (clearing invalid/expired tokens on `SessionExpiredError`) and restores the cached display profile if offline while a valid token exists in `SecureStore`. `logoutUser()` deletes both the `SecureStore` token and cached profile without resetting the user's theme preference.

## Application Architecture & Folder Structure

```text
App.tsx                        # Root Redux Provider, ThemeProvider, SafeAreaProvider
jest.setup.ts                  # Jest mocks for AsyncStorage, SecureStore, and NetInfo
docs/screenshots/              # Screenshot placeholders & capture checklist
src/
  app/
    AppNavigator.tsx           # Hydrates theme, session, favourites, offline cache; root NetInfo listener
    AuthNavigator.tsx          # Unauthenticated stack (Login, Register)
    MainNavigator.tsx          # Bottom tabs (HomeTab, FavouritesTab, ProfileTab) + Home -> TeamDetails stack
  components/                  # Reusable themed UI primitives
    AppButton.tsx
    AppHeader.tsx
    AppInput.tsx
    EmptyState.tsx
    ErrorMessage.tsx
    ErrorView.tsx
    LoadingIndicator.tsx
    OfflineBanner.tsx
    SearchBar.tsx
    SectionHeader.tsx
    ThemeToggle.tsx
  features/
    auth/                      # Login, Register, Zod validation, DummyJSON authService, authSlice & tests
    favourites/                # Normalized favouritesSlice, AsyncStorage persistence, FavouritesScreen & tests
    settings/                  # themeSlice, themeStorage, ProfileScreen & tests
    sports/                    # TheSportsDB RTK Query sportsApi, offlineSlice, sportsCache, Home & TeamDetails & tests
  services/
    network.ts                 # NetInfo tri-state connectivity helper & subscription
    secureStorage.ts           # Expo SecureStore token wrapper
    storage.ts                 # Generic AsyncStorage JSON wrapper (non-sensitive data only)
  store/
    hooks.ts                   # Typed useAppDispatch & useAppSelector
    store.ts                   # Redux store + listener middleware for centralized persistence
  theme/
    colors.ts                  # Dark and light color palettes (#0B0B0D / #FFFFFF / #800020)
    spacing.ts                 # Spacing, border radius, and 48 dp touch target tokens
    theme.ts                   # darkTheme, lightTheme, getTheme
    ThemeProvider.tsx          # React context consuming Redux theme state
    themeTypes.ts              # Strict AppTheme & ThemePalette interfaces
    typography.ts              # Typography presets
  types/
    auth.ts                    # AuthUser, DTOs, and AuthState
    navigation.ts              # Strongly typed React Navigation param lists & screen props
```

## Navigation Explanation

- **Conditional Auth Gate (`AppNavigator.tsx`):** Waits for startup hydration (`restoreSession`, `hydrateTheme`, `hydrateFavourites`, `hydrateOfflineState`), then renders `MainNavigator` when `isAuthenticated === true` or `AuthNavigator` when signed out. Unauthenticated users cannot access protected screens.
- **Auth Stack (`AuthNavigator.tsx`):** `Login` ↔ `Register`.
- **Main Tabs & Nested Stack (`MainNavigator.tsx`):** Bottom tabs for `HomeTab`, `FavouritesTab`, and `ProfileTab`. `HomeTab` hosts a nested native stack (`HomeMain` → `TeamDetails`). `TeamDetails` receives strictly `{ teamId: string }`—never the full team object—so details always resolve by ID from RTK Query or the offline cache.

## Redux Toolkit and RTK Query Explanation

- **`sportsApi` (`src/features/sports/sportsApi.ts`):** Uses `createApi` and `fetchBaseQuery` against TheSportsDB v1 (`key=123`), normalizes nullable DTOs into `League`, `Team`, and `Player` models, and formats rate-limit (`429`) and network errors cleanly.
- **Feature Slices:** `authSlice` (auth state), `favouritesSlice` (normalized `{ ids, entities }`), `offlineSlice` (NetInfo status, `reconnectSignal`, and hydrated sports cache), and `themeSlice` (`'dark' | 'light'`).
- **`persistenceMiddleware` (`src/store/store.ts`):** Uses `createListenerMiddleware` to react to `toggleFavouriteTeam`, `removeFavouriteTeam`, `setThemeMode`, `toggleThemeMode`, and fulfilled `sportsApi` queries—keeping `AsyncStorage` writes centralized and out of UI components.

## Offline-First Workflow

1. **Startup Hydration:** `AppNavigator` subscribes once to `NetInfo` and dispatches `hydrateOfflineState()` + `hydrateFavourites()` in parallel.
2. **Online Usage:** `sportsApi` fetches leagues, teams, and team details; valid non-empty responses update Redux and persist to `AsyncStorage` with timestamps via `sportsCache.ts`.
3. **Offline Usage:** When `networkStatus === 'disconnected'`, live queries are skipped (`skip: isOffline`), `OfflineBanner` renders (`"You're offline – Showing previously saved sports data."`), and screens display cached leagues, the last saved team list, cached team details, and persisted favourites.
4. **First Launch Offline:** When no cache exists and the device is offline, clear `EmptyState` guidance prompts the user to connect once to download initial data.
5. **Failed Online Refresh:** Existing valid cache is never overwritten by empty or failed API responses; previously saved teams remain visible with a non-destructive notice.
6. **Automatic Reconnect Refresh:** Transitioning `disconnected -> connected` increments `reconnectSignal` once, triggering a single refresh of active sports data while keeping cached items visible until fresh data arrives.

## Local Persistence Explanation

| Mechanism | Stored Data | Reason |
| :--- | :--- | :--- |
| **Expo SecureStore** | JWT `accessToken` | Encrypted OS-level storage (Keychain / Keystore) for sensitive credentials. |
| **AsyncStorage** | Cached sports lists/details, favourites, theme mode, non-sensitive display profile | Lightweight key-value persistence for non-secret offline state and UI preferences. |

## Dark Mode Bonus Feature

- Controlled centrally by `themeSlice.ts` + `ThemeProvider.tsx` (`useTheme()`).
- Accessible `ThemeToggle` switch in `ProfileScreen` updates all screens, headers, tab bars, navigation theme, and `StatusBar` immediately.
- Persists to `AsyncStorage` (`playzone_theme_mode_v1`) and is preserved across logout and app restarts.

## Installation & Environment Configuration

No `.env` file or paid API keys are required. All free endpoints (`DummyJSON` and `TheSportsDB` test key `123`) are configured in `src/features/auth/services/authService.ts` and `src/features/sports/sportsConfig.ts`.

```bash
git clone https://github.com/RashmiAbeysekera/Playzone.git
cd Playzone
npm install
```

## How to Run the App

```bash
npx expo start
```

- Press **`a`** for Android Emulator (`npm run android`)
- Press **`i`** for iOS Simulator on macOS (`npm run ios`)
- Press **`w`** for Web browser (`npm run web`)
- Or scan the QR code using **Expo Go (SDK 58)** on a physical device.

To log in, use an existing DummyJSON user email & password from `https://dummyjson.com/users` (for example, `emily.johnson@x.dummyjson.com` / `emilyspass`).

## How to Execute Tests & Quality Checks

```bash
npm test            # Run Jest unit & integration tests (4 suites, 15 tests)
npm run typecheck   # Run TypeScript compiler check (tsc --noEmit)
npm run lint        # Run ESLint across project
npx expo-doctor     # Verify Expo SDK dependencies and project configuration
```

## Screenshots

Screenshot placeholders and capture instructions are prepared in [`docs/screenshots/README.md`](docs/screenshots/README.md) covering Login, Home, Team Details, Favourites, Offline state, Dark mode, and Light mode. Screenshots have not yet been captured and will be added prior to final demo submission.

## Key Decisions

1. **Why Expo was chosen:** Expo (SDK 58) provides fast cross-platform iteration across Android, iOS, and Web, built-in `expo-secure-store` and `expo-font` native modules without manual Xcode/Gradle configuration, and `expo-doctor` dependency verification.
2. **Why Redux Toolkit and RTK Query were chosen:** Redux Toolkit eliminates boilerplate for feature slices (`auth`, `favourites`, `offline`, `theme`), while RTK Query handles API loading/error states, request deduplication, and short-term in-memory caching for TheSportsDB rate limits (`key=123`). `createListenerMiddleware` bridges RTK Query fulfilled actions directly to `AsyncStorage`.
3. **Why AsyncStorage and SecureStore have different responsibilities:** Authentication tokens are sensitive credentials and belong strictly in hardware-backed/encrypted `Expo SecureStore`. Non-secret sports caches, favourites, and theme preferences belong in `AsyncStorage` so they remain fast, inspectable, and cleanly separated from security state.
4. **How offline-first functionality works without `redux-persist`:** Rather than persisting RTK Query's internal transient cache state (which includes fetch statuses and timestamps that can go stale across restarts), `sportsCache.ts` + `offlineSlice.ts` persist only validated, normalized domain objects (`League`, `Team`, `Player`) and restore them deterministically before the UI renders.
5. **Why a feature-based folder structure was chosen:** Grouping `auth`, `sports`, `favourites`, and `settings` into self-contained feature folders alongside shared `components`, `services`, `store`, and `theme` layers keeps UI screens decoupled from API/storage logic and makes adding or testing individual features straightforward.

## Known API Limitations

- **DummyJSON Simulated Registration:** `POST /users/add` returns HTTP `201` with a mock user ID (e.g., `209`) without persisting the account in DummyJSON's backend directory, so newly registered emails cannot subsequently sign in.
- **DummyJSON Email-to-Username Resolution:** DummyJSON's `/auth/login` endpoint expects `username` rather than `email`, so `authService.ts` resolves `email -> username` via `GET /users/filter` before authenticating.
- **DummyJSON Malformed Token Status:** `GET /auth/me` returns HTTP `500` (`invalid token`) for malformed JWTs instead of `401`, which `authService.ts` explicitly maps to `SessionExpiredError`.
- **TheSportsDB Free Key `123`:** The legacy key `3` is permanently disabled (`403`). Free test key `123` caps responses (10 leagues on `all_leagues.php`, 24 teams on `lookup_all_teams.php`, 10 players on `lookup_all_players.php`) and enforces rate limits (HTTP `429`), handled via conservative RTK Query caching and local search filtering.
- **Expo SecureStore on Web:** `expo-secure-store` is only supported on native iOS/Android; on Web, sessions remain active in memory for the current tab without falling back to `AsyncStorage`.
