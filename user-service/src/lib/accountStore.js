import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { buildUserId, normalizeEmail } from './identity.js';

const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
const PASSWORD_NUMBER_REGEX = /\d/;
const ALLOW_DEMO_ACCOUNTS =
  process.env.NODE_ENV !== 'production' &&
  process.env.ALLOW_DEMO_ACCOUNTS !== 'false';

const accountsByEmail = new Map();

function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordHash(password, salt, expectedHash) {
  if (
    typeof password !== 'string' ||
    typeof salt !== 'string' ||
    typeof expectedHash !== 'string'
  ) {
    return false;
  }

  const incomingHash = Buffer.from(hashPassword(password, salt), 'hex');
  const storedHash = Buffer.from(expectedHash, 'hex');

  if (incomingHash.length !== storedHash.length) {
    return false;
  }

  return timingSafeEqual(incomingHash, storedHash);
}

function buildAccountUser(account) {
  return {
    id: buildUserId({
      email: account.email,
      phone: account.profile.phone || '',
      role: account.role
    }),
    name: account.profile.name || 'SpotHai User',
    email: account.email,
    phone: account.profile.phone || '',
    vehicleNumber: account.profile.vehicleNumber || '',
    role: account.role
  };
}

function createStoredAccount({
  role,
  profile,
  passwordHash,
  salt,
  createdAt = new Date().toISOString()
}) {
  const email = normalizeEmail(profile.email);

  return {
    email,
    role,
    profile: {
      name: typeof profile.name === 'string' ? profile.name.trim() : '',
      email,
      phone: typeof profile.phone === 'string' ? profile.phone.trim() : '',
      vehicleNumber:
        typeof profile.vehicleNumber === 'string'
          ? profile.vehicleNumber.trim().toUpperCase()
          : ''
    },
    passwordHash,
    salt,
    createdAt,
    updatedAt: createdAt
  };
}

function seedDemoAccount({ email, password, role, name }) {
  const passwordRecord = createPasswordRecord(password);
  const account = createStoredAccount({
    role,
    profile: {
      name,
      email,
      phone: '',
      vehicleNumber: ''
    },
    ...passwordRecord
  });

  accountsByEmail.set(account.email, account);
}

export function validatePassword(password) {
  const value = typeof password === 'string' ? password : '';

  if (!value) {
    return {
      ok: false,
      error: 'missing_password',
      message: 'Password is required.'
    };
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      error: 'password_too_short',
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
    };
  }

  if (
    !PASSWORD_LOWERCASE_REGEX.test(value) ||
    !PASSWORD_UPPERCASE_REGEX.test(value) ||
    !PASSWORD_NUMBER_REGEX.test(value)
  ) {
    return {
      ok: false,
      error: 'password_too_weak',
      message: 'Password must include uppercase, lowercase, and a number.'
    };
  }

  return {
    ok: true,
    password: value
  };
}

export function createPasswordRecord(password) {
  const salt = randomBytes(16).toString('hex');

  return {
    salt,
    passwordHash: hashPassword(password, salt)
  };
}

export function findAccountByEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  return normalizedEmail ? accountsByEmail.get(normalizedEmail) || null : null;
}

export function registerAccount({ role, profile, passwordRecord }) {
  const email = normalizeEmail(profile.email);
  if (!email) {
    return {
      ok: false,
      error: 'missing_email',
      message: 'Email address is required to register an account.'
    };
  }

  if (accountsByEmail.has(email)) {
    return {
      ok: false,
      error: 'account_already_exists',
      message: 'An account with this email already exists. Please sign in instead.'
    };
  }

  const account = createStoredAccount({
    role,
    profile: {
      ...profile,
      email
    },
    passwordHash: passwordRecord.passwordHash,
    salt: passwordRecord.salt
  });

  accountsByEmail.set(email, account);

  return {
    ok: true,
    user: buildAccountUser(account)
  };
}

export function authenticateAccount({ email, password, role }) {
  const account = findAccountByEmail(email);

  if (!account) {
    return {
      ok: false,
      error: 'invalid_credentials',
      message: 'Email or password is incorrect.'
    };
  }

  if (account.role !== role) {
    return {
      ok: false,
      error: 'role_mismatch',
      message: `This account is registered as ${account.role}, not ${role}.`
    };
  }

  if (!verifyPasswordHash(password, account.salt, account.passwordHash)) {
    return {
      ok: false,
      error: 'invalid_credentials',
      message: 'Email or password is incorrect.'
    };
  }

  return {
    ok: true,
    user: buildAccountUser(account)
  };
}

export function getAccountStats() {
  return {
    accounts: accountsByEmail.size
  };
}

if (ALLOW_DEMO_ACCOUNTS) {
  seedDemoAccount({
    email: 'operator@spothai.local',
    password: 'Operator@123',
    role: 'operator',
    name: 'Operator Demo'
  });

  seedDemoAccount({
    email: 'admin@spothai.local',
    password: 'Admin@123',
    role: 'admin',
    name: 'Admin Demo'
  });
}
