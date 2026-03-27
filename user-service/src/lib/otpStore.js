import { randomUUID } from 'node:crypto';
import { buildContactKeys, maskEmail, maskPhone } from './identity.js';
import { OTP_MAX_ATTEMPTS, verifyOtpHash } from './otp.js';

const otpSessions = new Map();
const otpSessionByContactKey = new Map();
const refreshSessions = new Map();

function nowMs() {
  return Date.now();
}

function isExpired(isoString) {
  return new Date(isoString).getTime() <= nowMs();
}

function deleteOtpSession(sessionId) {
  const session = otpSessions.get(sessionId);
  if (!session) {
    return;
  }

  otpSessions.delete(sessionId);
  for (const key of session.contactKeys) {
    if (otpSessionByContactKey.get(key) === sessionId) {
      otpSessionByContactKey.delete(key);
    }
  }
}

export function invalidateOtpSession(sessionId) {
  deleteOtpSession(sessionId);
}

function cleanupOtpSessions() {
  for (const [sessionId, session] of otpSessions.entries()) {
    if (isExpired(session.expiresAt)) {
      deleteOtpSession(sessionId);
    }
  }
}

function cleanupRefreshSessions() {
  for (const [tokenId, session] of refreshSessions.entries()) {
    if (isExpired(session.expiresAt)) {
      refreshSessions.delete(tokenId);
    }
  }
}

export function getOtpSessionSummary(session) {
  return {
    status: 'pending_verification',
    sessionId: session.id,
    purpose: session.purpose,
    role: session.role,
    expiresAt: session.expiresAt,
    resendAvailableAt: session.resendAvailableAt,
    availableChannels: session.availableChannels,
    maskedTargets: {
      email: maskEmail(session.profile.email),
      phone: maskPhone(session.profile.phone)
    },
    profile: {
      name: session.profile.name || '',
      email: session.profile.email || '',
      phone: session.profile.phone || '',
      vehicleNumber: session.profile.vehicleNumber || ''
    }
  };
}

export function createOtpSession({
  purpose,
  role,
  profile,
  challenge,
  accountDraft = null
}) {
  cleanupOtpSessions();
  const contactKeys = buildContactKeys(profile);

  for (const key of contactKeys) {
    const existingSessionId = otpSessionByContactKey.get(key);
    const existingSession = existingSessionId
      ? otpSessions.get(existingSessionId)
      : undefined;

    if (!existingSession) {
      continue;
    }

    if (isExpired(existingSession.expiresAt)) {
      deleteOtpSession(existingSession.id);
      continue;
    }

    if (new Date(existingSession.resendAvailableAt).getTime() > nowMs()) {
      return {
        ok: false,
        error: 'otp_cooldown_active',
        retryAfterMs:
          new Date(existingSession.resendAvailableAt).getTime() - nowMs(),
        session: existingSession
      };
    }

    deleteOtpSession(existingSession.id);
  }

  const session = {
    id: randomUUID(),
    purpose,
    role,
    profile,
    accountDraft,
    otpHash: challenge.otpHash,
    salt: challenge.salt,
    createdAt: challenge.createdAt,
    expiresAt: challenge.expiresAt,
    resendAvailableAt: challenge.resendAvailableAt,
    attempts: 0,
    maxAttempts: OTP_MAX_ATTEMPTS,
    contactKeys,
    availableChannels: [
      ...(profile.email ? ['email'] : []),
      ...(profile.phone ? ['sms'] : [])
    ]
  };

  otpSessions.set(session.id, session);
  for (const key of contactKeys) {
    otpSessionByContactKey.set(key, session.id);
  }

  return { ok: true, session };
}

export function resendOtpSession(sessionId) {
  cleanupOtpSessions();
  const session = otpSessions.get(sessionId);

  if (!session) {
    return { ok: false, error: 'verification_session_missing' };
  }

  if (isExpired(session.expiresAt)) {
    deleteOtpSession(sessionId);
    return { ok: false, error: 'expired_otp' };
  }

  if (session.attempts >= session.maxAttempts) {
    return { ok: false, error: 'too_many_attempts' };
  }

  if (new Date(session.resendAvailableAt).getTime() > nowMs()) {
    return {
      ok: false,
      error: 'otp_cooldown_active',
      retryAfterMs: new Date(session.resendAvailableAt).getTime() - nowMs(),
      session
    };
  }

  return { ok: true, session };
}

export function applyOtpChallenge(sessionId, challenge) {
  cleanupOtpSessions();
  const session = otpSessions.get(sessionId);

  if (!session) {
    return null;
  }

  session.otpHash = challenge.otpHash;
  session.salt = challenge.salt;
  session.createdAt = challenge.createdAt;
  session.expiresAt = challenge.expiresAt;
  session.resendAvailableAt = challenge.resendAvailableAt;
  session.attempts = 0;

  return session;
}

export function verifyOtpSession(sessionId, otpInput) {
  cleanupOtpSessions();
  const session = otpSessions.get(sessionId);

  if (!session) {
    return { ok: false, error: 'verification_session_missing' };
  }

  if (isExpired(session.expiresAt)) {
    deleteOtpSession(sessionId);
    return { ok: false, error: 'expired_otp' };
  }

  if (session.attempts >= session.maxAttempts) {
    return { ok: false, error: 'too_many_attempts' };
  }

  const isValid = verifyOtpHash(otpInput, session.salt, session.otpHash);
  if (!isValid) {
    session.attempts += 1;

    if (session.attempts >= session.maxAttempts) {
      return { ok: false, error: 'too_many_attempts' };
    }

    return {
      ok: false,
      error: 'invalid_otp',
      remainingAttempts: session.maxAttempts - session.attempts
    };
  }

  deleteOtpSession(sessionId);
  return { ok: true, session };
}

export function storeRefreshSession({
  tokenId,
  userId,
  role,
  expiresAt
}) {
  cleanupRefreshSessions();
  refreshSessions.set(tokenId, {
    tokenId,
    userId,
    role,
    expiresAt
  });
}

export function rotateRefreshSession(currentTokenId) {
  cleanupRefreshSessions();
  const currentSession = refreshSessions.get(currentTokenId);
  if (!currentSession) {
    return null;
  }

  refreshSessions.delete(currentTokenId);
  return currentSession;
}

export function getAuthStats() {
  cleanupOtpSessions();
  cleanupRefreshSessions();

  return {
    pendingOtpSessions: otpSessions.size,
    refreshSessions: refreshSessions.size
  };
}
