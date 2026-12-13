# AI Usage Declaration – PLAYZONE (IN3210)

## AI Tools Used

- **Antigravity AI Coding Assistant** (integrated in workspace for planning, code generation, debugging, test authoring, and documentation drafting).

## What AI Helped Implement

- Initialized the Expo SDK 58 TypeScript project structure and installed compatible React Navigation, Redux Toolkit, Zod, NetInfo, AsyncStorage, and SecureStore dependencies.
- Structured the feature-based architecture (`src/app`, `src/components`, `src/features/*`, `src/services`, `src/store`, `src/theme`, `src/types`).
- Implemented Redux Toolkit slices (`authSlice`, `favouritesSlice`, `offlineSlice`, `themeSlice`), RTK Query `sportsApi`, and centralized persistence middleware.
- Built reusable themed UI components and screens for Login, Register, Home discovery, Team Details, Favourites, and Profile/Settings.
- Authored Jest unit/integration test suites, `README.md`, and this `AI_USAGE.md` summary.

## Parts Reviewed and Modified During Evaluation

Every generated module was audited against live API responses, ESLint rules, TypeScript strict checks, and assignment constraints, leading to several concrete corrections:

1. **DummyJSON Email Login & Token Expiry Handling:**
   - *Initial AI assumption:* Sending an email directly to DummyJSON `/auth/login` and checking only `401`/`403` on `/auth/me`.
   - *Verified correction:* Live API checks showed DummyJSON `/auth/login` rejects email strings (`400 Invalid credentials`) and `/auth/me` returns HTTP `500` (`invalid token`) on malformed tokens. Updated `src/features/auth/services/authService.ts` to resolve `email -> username` via `/users/filter` first and treat `400`/`401`/`403`/token error messages as `SessionExpiredError`.
2. **TheSportsDB Free API Key `3` vs `123`:**
   - *Initial assumption:* Using public test key `3`.
   - *Verified correction:* Live API testing returned HTTP `403` (*key `3` permanently disabled; use `123`*), and rapid calls triggered HTTP `429` HTML pages. Updated `src/features/sports/sportsConfig.ts` to use key `123`, tuned RTK Query cache lifecycles, implemented local search filtering before global API queries, and added `429` handling in `getSportsErrorMessage`.
3. **Offline Startup Session Restoration & RTK Query Reconnect Guard:**
   - *Audit finding:* `restoreSession()` initially returned `null` when `/auth/me` failed offline, which would log the user out on offline restart and block access to cached sports data. Additionally, calling `refetch()` on a skipped RTK Query hook immediately upon reconnecting could target an uninitialized query.
   - *Correction:* Cached only the non-sensitive `AuthUser` display profile in `AsyncStorage` (never tokens) for offline restoration when `SecureStore` holds a valid token, and added `!isUninitialized` guards in `HomeScreen.tsx` and `TeamDetailsScreen.tsx`.
4. **Expo Runtime & Jest / ESLint Compatibility:**
   - Installed missing `expo-font` (flagged by `expo-doctor` as a peer dependency of `@expo/vector-icons`) and `react-native-web` / `react-dom`.
   - Removed `useEffect` synchronous `setState` calls flagged by `eslint-plugin-react-hooks` (`RemoteBadgeImage.tsx`, `TeamDetailsScreen.tsx`, `HomeScreen.tsx`), and configured Jest `transformIgnorePatterns` for `immer` and Redux ESM modules.

## Verification Performed

- Ran **Jest** (`npm test`) — 4 test suites, 15 unit/integration tests covering auth validation & SecureStore isolation, favourites reducer & persistence, offline cache & NetInfo transitions, and theme persistence across logout.
- Ran **TypeScript** (`npm run typecheck` / `tsc --noEmit`) and **ESLint** (`npm run lint`) — 0 errors.
- Ran **`npx expo-doctor`** — 20/20 checks passed.
- Ran **`npx expo export`** for both Android and Web platforms to verify Metro bundling.
- Probed live **DummyJSON** and **TheSportsDB** endpoints via Node to confirm actual response schemas and error statuses.
