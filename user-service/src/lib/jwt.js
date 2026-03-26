import { createHmac, randomUUID } from 'node:crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'spothai-dev-jwt-secret';
const ACCESS_TOKEN_TTL_SECONDS = Number(process.env.ACCESS_TOKEN_TTL_SECONDS || 900);
const REFRESH_TOKEN_TTL_SECONDS = Number(
  process.env.REFRESH_TOKEN_TTL_SECONDS || 604800
);

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${padding}`, 'base64').toString('utf8');
}

function signJwt(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function issueTokenPair(user) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const accessTokenExpiresAt = new Date(
    (nowSeconds + ACCESS_TOKEN_TTL_SECONDS) * 1000
  ).toISOString();
  const refreshTokenExpiresAt = new Date(
    (nowSeconds + REFRESH_TOKEN_TTL_SECONDS) * 1000
  ).toISOString();
  const refreshTokenId = randomUUID();

  const accessToken = signJwt({
    sub: user.id,
    role: user.role,
    type: 'access',
    name: user.name,
    email: user.email,
    phone: user.phone,
    iat: nowSeconds,
    exp: nowSeconds + ACCESS_TOKEN_TTL_SECONDS
  });

  const refreshToken = signJwt({
    sub: user.id,
    role: user.role,
    type: 'refresh',
    jti: refreshTokenId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    iat: nowSeconds,
    exp: nowSeconds + REFRESH_TOKEN_TTL_SECONDS
  });

  return {
    accessToken,
    refreshToken,
    refreshTokenId,
    accessTokenExpiresAt,
    refreshTokenExpiresAt
  };
}

export function verifyJwt(token) {
  if (typeof token !== 'string') {
    throw new Error('token_missing');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('token_malformed');
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const expectedSignature = createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  if (signature !== expectedSignature) {
    throw new Error('token_invalid_signature');
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload));
  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
    throw new Error('token_expired');
  }

  return payload;
}
