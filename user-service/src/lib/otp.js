import {
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual
} from 'node:crypto';

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function createOtpCode() {
  return randomInt(0, 1_000_000).toString().padStart(OTP_LENGTH, '0');
}

export function createOtpChallenge() {
  const otp = createOtpCode();
  const salt = randomBytes(16).toString('hex');
  const now = Date.now();

  return {
    otp,
    salt,
    otpHash: hashOtp(otp, salt),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + OTP_TTL_MS).toISOString(),
    resendAvailableAt: new Date(now + OTP_RESEND_COOLDOWN_MS).toISOString()
  };
}

export function hashOtp(otp, salt) {
  return scryptSync(otp, salt, 32).toString('hex');
}

export function isOtpFormatValid(value) {
  return typeof value === 'string' && /^\d{6}$/.test(value);
}

export function verifyOtpHash(inputOtp, salt, expectedHash) {
  if (typeof inputOtp !== 'string' || typeof salt !== 'string') {
    return false;
  }

  const incomingHash = Buffer.from(hashOtp(inputOtp, salt), 'hex');
  const storedHash = Buffer.from(expectedHash, 'hex');

  if (incomingHash.length !== storedHash.length) {
    return false;
  }

  return timingSafeEqual(incomingHash, storedHash);
}
