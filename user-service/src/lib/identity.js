import { createHash } from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const E164_REGEX = /^\+[1-9]\d{7,14}$/;

export function normalizeEmail(email) {
  if (typeof email !== 'string') {
    return '';
  }

  return email.trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(email);
}

export function normalizePhone(phone) {
  if (typeof phone !== 'string') {
    return '';
  }

  const trimmed = phone.trim();
  if (!trimmed) {
    return '';
  }

  if (E164_REGEX.test(trimmed)) {
    return trimmed;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) {
    return '';
  }

  if (digits.length === 10) {
    return `+91${digits}`;
  }

  if (digits.length < 8 || digits.length > 15) {
    return '';
  }

  return `+${digits}`;
}

export function isValidE164Phone(phone) {
  return E164_REGEX.test(phone);
}

export function buildContactKeys({ email, phone }) {
  const keys = [];

  if (email) {
    keys.push(`email:${email}`);
  }

  if (phone) {
    keys.push(`phone:${phone}`);
  }

  return keys;
}

export function maskEmail(email) {
  if (!email) {
    return undefined;
  }

  const [name, domain] = email.split('@');
  if (!name || !domain) {
    return email;
  }

  const visible = name.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(name.length - 2, 2))}@${domain}`;
}

export function maskPhone(phone) {
  if (!phone) {
    return undefined;
  }

  const digits = phone.replace(/\D/g, '');
  const lastFour = digits.slice(-4);
  return `+${'*'.repeat(Math.max(digits.length - 4, 6))}${lastFour}`;
}

export function buildUserId({ email, phone, role }) {
  const stableValue = [email || '', phone || '', role || 'user'].join('|');
  return `usr_${createHash('sha256').update(stableValue).digest('hex').slice(0, 12)}`;
}

export function buildUserProfile(session) {
  return {
    id: buildUserId(session.profile),
    name:
      session.profile.name ||
      (session.role === 'admin'
        ? 'Admin User'
        : session.role === 'operator'
        ? 'Operator User'
        : 'Driver User'),
    email: session.profile.email || '',
    phone: session.profile.phone || '',
    vehicleNumber: session.profile.vehicleNumber || '',
    role: session.role
  };
}
