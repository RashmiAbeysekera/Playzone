import type {
  AuthUser,
  DummyJsonLoginResponse,
  DummyJsonUserResponse,
  DummyJsonUsersFilterResponse,
  LoginCredentials,
  LoginResult,
  RegisterPayload,
  SimulatedRegistrationResult,
} from '../../../types/auth';

const DUMMY_JSON_BASE_URL = 'https://dummyjson.com';
const SESSION_EXPIRY_MINUTES = 60;

/**
 * Error thrown when an existing access token is rejected by the server (401/403).
 */
export class SessionExpiredError extends Error {
  constructor(message = 'Your session has expired. Please sign in again.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

function mapDummyJsonUser(raw: Pick<DummyJsonUserResponse, 'id' | 'username' | 'email' | 'firstName' | 'lastName' | 'image'>): AuthUser {
  const fullName = [raw.firstName, raw.lastName].filter(Boolean).join(' ').trim() || raw.username;
  return {
    id: raw.id,
    username: raw.username,
    email: raw.email,
    firstName: raw.firstName,
    lastName: raw.lastName,
    fullName,
    image: raw.image,
  };
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body.message === 'string' && body.message.trim().length > 0) {
      return body.message;
    }
  } catch {
    // Fall back to the generic message if the response is not JSON.
  }
  return fallback;
}

/**
 * Resolves an email address to its DummyJSON username via `/users/filter`.
 * DummyJSON's `/auth/login` endpoint authenticates by `username` rather than `email`.
 */
async function resolveUsernameByEmail(email: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const url = `${DUMMY_JSON_BASE_URL}/users/filter?key=email&value=${encodeURIComponent(normalizedEmail)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to verify account right now. Please try again.');
  }

  const data = (await response.json()) as DummyJsonUsersFilterResponse;
  const matchedUser = data.users.find(
    (candidate) => candidate.email.toLowerCase() === normalizedEmail
  );

  if (!matchedUser?.username) {
    throw new Error('Invalid email or password.');
  }

  return matchedUser.username;
}

/**
 * Authenticates a user against DummyJSON `/auth/login`.
 * First resolves the entered email to the DummyJSON username, then verifies credentials
 * with DummyJSON without bypassing authentication or mocking tokens.
 */
export async function loginWithEmail(credentials: LoginCredentials): Promise<LoginResult> {
  const username = await resolveUsernameByEmail(credentials.email);

  const response = await fetch(`${DUMMY_JSON_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username,
      password: credentials.password,
      expiresInMins: SESSION_EXPIRY_MINUTES,
    }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Invalid email or password.');
    throw new Error(message);
  }

  const data = (await response.json()) as DummyJsonLoginResponse;
  if (!data.accessToken) {
    throw new Error('Authentication response did not include an access token.');
  }

  return {
    user: mapDummyJsonUser(data),
    accessToken: data.accessToken,
  };
}

/**
 * Submits a registration request to DummyJSON's simulated `/users/add` endpoint.
 *
 * IMPORTANT LIMITATION:
 * DummyJSON `/users/add` is a simulated endpoint. It validates and echoes back a new
 * user object (HTTP 201) without persisting the user in DummyJSON's backend database.
 * Consequently, newly registered emails cannot be used to log in afterwards; login
 * requires an existing DummyJSON directory user.
 */
export async function registerUser(
  payload: RegisterPayload
): Promise<SimulatedRegistrationResult> {
  const nameParts = payload.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] ?? '';
  const lastName = nameParts.slice(1).join(' ');
  const normalizedEmail = payload.email.trim().toLowerCase();

  const response = await fetch(`${DUMMY_JSON_BASE_URL}/users/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName,
      lastName,
      email: normalizedEmail,
      password: payload.password,
    }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Registration failed. Please try again.');
    throw new Error(message);
  }

  const data = (await response.json()) as DummyJsonUserResponse;
  const resolvedFullName =
    [data.firstName, data.lastName].filter(Boolean).join(' ').trim() || payload.fullName.trim();

  return {
    id: data.id,
    fullName: resolvedFullName,
    email: data.email || normalizedEmail,
  };
}

/**
 * Fetches the authenticated user's profile using a stored Bearer access token.
 * Throws SessionExpiredError when DummyJSON rejects the token as invalid or expired.
 */
export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  const response = await fetch(`${DUMMY_JSON_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Unable to restore your session.');
    const normalized = message.toLowerCase();
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403 ||
      normalized.includes('token') ||
      normalized.includes('signature') ||
      normalized.includes('jwt') ||
      normalized.includes('expired')
    ) {
      throw new SessionExpiredError(message);
    }
    throw new Error(message);
  }

  const data = (await response.json()) as DummyJsonUserResponse;
  return mapDummyJsonUser(data);
}
