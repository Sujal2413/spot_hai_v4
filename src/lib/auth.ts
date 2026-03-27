import { AppView } from './types';

export type AuthRole = 'user' | 'operator' | 'admin';
export type AuthPurpose = 'login' | 'signup';
export type OtpChannel = 'email' | 'sms';

export interface OtpDeliveryDiagnostic {
  channel: OtpChannel;
  provider: string;
  fallbackUsed: boolean;
  mocked: boolean;
}

export interface AuthProfile {
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
}

export interface OtpChallengeResponse {
  status: 'pending_verification';
  sessionId: string;
  purpose: AuthPurpose;
  role: AuthRole;
  expiresAt: string;
  resendAvailableAt: string;
  availableChannels: OtpChannel[];
  maskedTargets: {
    email?: string;
    phone?: string;
  };
  profile: AuthProfile;
  otpPreview?: string;
  deliveryDiagnostics?: OtpDeliveryDiagnostic[];
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  role: AuthRole;
}

export interface AuthenticatedResponse {
  status: 'authenticated';
  role: AuthRole;
  user: AuthenticatedUser;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

export interface AnonymousAuthState {
  status: 'anonymous';
}

export interface PendingVerificationAuthState extends OtpChallengeResponse {
  destinationView: AppView;
}

export interface AuthenticatedAuthState extends AuthenticatedResponse {
  status: 'authenticated';
}

export type AuthState =
  | AnonymousAuthState
  | PendingVerificationAuthState
  | AuthenticatedAuthState;

const AUTH_STORAGE_KEY = 'spothai.auth.state.v1';

export function createAnonymousAuthState(): AnonymousAuthState {
  return { status: 'anonymous' };
}

export function isPendingVerificationState(
  state: AuthState
): state is PendingVerificationAuthState {
  return state.status === 'pending_verification';
}

export function isAuthenticatedState(
  state: AuthState
): state is AuthenticatedAuthState {
  return state.status === 'authenticated';
}

function isFutureIsoString(value: string) {
  return Number.isFinite(new Date(value).getTime()) && new Date(value).getTime() > Date.now();
}

function normalizeStoredAuthState(value: unknown): AuthState {
  if (!value || typeof value !== 'object') {
    return createAnonymousAuthState();
  }

  const candidate = value as Partial<AuthState>;
  if (candidate.status === 'pending_verification') {
    if (
      typeof candidate.sessionId === 'string' &&
      typeof candidate.destinationView === 'string' &&
      isFutureIsoString(String(candidate.expiresAt))
    ) {
      return candidate as PendingVerificationAuthState;
    }

    return createAnonymousAuthState();
  }

  if (candidate.status === 'authenticated') {
    if (
      typeof candidate.accessToken === 'string' &&
      typeof candidate.refreshToken === 'string' &&
      isFutureIsoString(String(candidate.refreshTokenExpiresAt))
    ) {
      return candidate as AuthenticatedAuthState;
    }

    return createAnonymousAuthState();
  }

  return createAnonymousAuthState();
}

export function readStoredAuthState(): AuthState {
  if (typeof window === 'undefined') {
    return createAnonymousAuthState();
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return createAnonymousAuthState();
    }

    return normalizeStoredAuthState(JSON.parse(raw));
  } catch {
    return createAnonymousAuthState();
  }
}

export function writeStoredAuthState(state: AuthState) {
  if (typeof window === 'undefined') {
    return;
  }

  if (state.status === 'anonymous') {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
}

export function getStoredAccessToken() {
  const state = readStoredAuthState();
  return state.status === 'authenticated' ? state.accessToken : '';
}

export function createPendingVerificationState(
  challenge: OtpChallengeResponse,
  destinationView: AppView
): PendingVerificationAuthState {
  return {
    ...challenge,
    destinationView
  };
}
