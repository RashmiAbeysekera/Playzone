# PLAYZONE

Mobile sports application built for **IN3210 – Mobile Applications Development** (Student Index: **234004E**).

## Phase 1 (Day 1) Scope

- Feature-based Expo + React Native + TypeScript architecture (`Expo SDK 58`)
- Centralized dark-first design tokens (`colors`, `spacing`, `typography`) with light theme foundation for Day 4
- Reusable UI primitives (`AppButton`, `AppInput`, `LoadingIndicator`, `ErrorMessage`, `AuthInput`, `AuthScreenContainer`)
- Redux Toolkit authentication state (`authSlice`, typed `useAppDispatch` / `useAppSelector` hooks)
- Zod + React Hook Form validation for Login and Register flows
- DummyJSON authentication with Expo SecureStore token persistence and startup session restoration
- Strongly typed React Navigation (Auth stack, Bottom Tabs for Home / Favourites / Profile, and nested `Home -> TeamDetails` stack accepting `teamId`)

## Project Structure

```text
App.tsx
src/
  app/
    AppNavigator.tsx
    AuthNavigator.tsx
    MainNavigator.tsx
  components/
    AppButton.tsx
    AppInput.tsx
    ErrorMessage.tsx
    LoadingIndicator.tsx
  features/
    auth/
      authSlice.ts
      authValidation.ts
      components/
        AuthInput.tsx
        AuthScreenContainer.tsx
      screens/
        LoginScreen.tsx
        RegisterScreen.tsx
      services/
        authService.ts
    favourites/
      screens/
        FavouritesScreen.tsx
    settings/
      screens/
        ProfileScreen.tsx
    sports/
      screens/
        HomeScreen.tsx
        TeamDetailsScreen.tsx
  services/
    secureStorage.ts
    storage.ts
  store/
    hooks.ts
    store.ts
  theme/
    colors.ts
    spacing.ts
    typography.ts
  types/
    auth.ts
    navigation.ts
```

## Authentication & DummyJSON Limitations

- **Email-to-username resolution on Login:** DummyJSON's `POST /auth/login` endpoint authenticates by `username` rather than `email`. To support an email-based login form without bypassing real authentication, `authService.ts` resolves the entered email via `GET /users/filter?key=email&value=...` and then submits the resolved `username` and `password` to `POST /auth/login`.
- **Simulated Registration (`/users/add`):** Submitting the Register form sends the user details to DummyJSON's `POST /users/add` endpoint. DummyJSON simulates user creation by returning HTTP `201` with a mock user ID (e.g., `209`), **without persisting the account** in DummyJSON's server database. After simulated registration, the app redirects to the Login screen; signing in requires an existing DummyJSON user email from `https://dummyjson.com/users`.
- **Secure Token Storage:** Access tokens are stored exclusively via `expo-secure-store` (`src/services/secureStorage.ts`). Tokens and passwords are never stored in `AsyncStorage` or logged. Note that `expo-secure-store` does not support web browsers; session persistence across reloads applies to iOS and Android runtimes.

## Installation & Running

```bash
npm install
npx expo start
```

Available scripts:

- `npm run start` — start Expo dev server
- `npm run android` — launch on Android emulator/device
- `npm run ios` — launch on iOS simulator (macOS)
- `npm run web` — launch in browser
- `npm run typecheck` — run TypeScript (`tsc --noEmit`)
- `npm run lint` — run ESLint (`eslint .`)
