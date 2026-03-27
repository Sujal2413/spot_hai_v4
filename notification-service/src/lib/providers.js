import { randomUUID } from 'node:crypto';
import nodemailer from 'nodemailer';

export const REQUEST_TIMEOUT_MS = Number(
  process.env.PROVIDER_REQUEST_TIMEOUT_MS || 5000
);
const CIRCUIT_BREAKER_FAILURE_THRESHOLD = 3;
const CIRCUIT_BREAKER_OPEN_MS = 10 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const E164_REGEX = /^\+[1-9]\d{7,14}$/;
const SUPPORTED_EMAIL_PROVIDERS = new Set(['', 'gmail', 'mock']);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID?.trim() || '';
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN?.trim() || '';
const TWILIO_FROM_NUMBER = process.env.TWILIO_FROM_NUMBER?.trim() || '';
const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY?.trim() || '';
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID?.trim() || '';
const GMAIL_SMTP_HOST = process.env.GMAIL_SMTP_HOST?.trim() || 'smtp.gmail.com';
const GMAIL_SMTP_PORT = Number(process.env.GMAIL_SMTP_PORT || 465);
const GMAIL_SMTP_SECURE =
  typeof process.env.GMAIL_SMTP_SECURE === 'string'
    ? process.env.GMAIL_SMTP_SECURE.trim() === 'true'
    : GMAIL_SMTP_PORT === 465;
const GMAIL_SMTP_USER = process.env.GMAIL_SMTP_USER?.trim() || '';
const GMAIL_SMTP_PASS = process.env.GMAIL_SMTP_PASS?.trim() || '';
const GMAIL_FROM_EMAIL = process.env.GMAIL_FROM_EMAIL?.trim() || GMAIL_SMTP_USER;
const GMAIL_FROM_NAME =
  process.env.GMAIL_FROM_NAME?.trim() || 'Spot hai Support';
const ALLOW_CONSOLE_FALLBACK =
  process.env.ALLOW_NOTIFICATION_CONSOLE_FALLBACK === 'true';

const providerCircuitState = new Map();
let gmailTransporter = null;

function createNotificationError(code, message, statusCode, details = {}) {
  const error = new Error(message);
  error.code = code;
  error.statusCode = statusCode;
  Object.assign(error, details);
  return error;
}

function nowIsoString() {
  return new Date().toISOString();
}

function getCircuitState(providerName) {
  return (
    providerCircuitState.get(providerName) || {
      consecutiveFailures: 0,
      openUntil: null
    }
  );
}

function recordProviderSuccess(providerName) {
  providerCircuitState.set(providerName, {
    consecutiveFailures: 0,
    openUntil: null
  });
}

function recordProviderFailure(providerName, countTowardCircuit = true) {
  if (!countTowardCircuit) {
    return;
  }

  const state = getCircuitState(providerName);
  const consecutiveFailures = state.consecutiveFailures + 1;
  const openUntil =
    consecutiveFailures >= CIRCUIT_BREAKER_FAILURE_THRESHOLD
      ? new Date(Date.now() + CIRCUIT_BREAKER_OPEN_MS).toISOString()
      : null;

  providerCircuitState.set(providerName, {
    consecutiveFailures,
    openUntil
  });
}

function isCircuitOpen(providerName) {
  const state = getCircuitState(providerName);
  if (!state.openUntil) {
    return false;
  }

  if (new Date(state.openUntil).getTime() <= Date.now()) {
    providerCircuitState.set(providerName, {
      consecutiveFailures: 0,
      openUntil: null
    });
    return false;
  }

  return true;
}

function logDeliveryEvent(transactionId, channel, provider, status, details = {}) {
  console.info(`[${transactionId}] [${channel}] [${provider}] [${status}]`, details);
}

export function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  return fetch(url, {
    ...options,
    signal: controller.signal
  }).finally(() => {
    clearTimeout(timeoutId);
  });
}

function safeParseJson(text) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function parseProviderResponse(response) {
  const text = await response.text();
  return safeParseJson(text);
}

function getGmailTransporter() {
  if (!gmailTransporter) {
    gmailTransporter = nodemailer.createTransport({
      host: GMAIL_SMTP_HOST,
      port: GMAIL_SMTP_PORT,
      secure: GMAIL_SMTP_SECURE,
      auth: {
        user: GMAIL_SMTP_USER,
        pass: GMAIL_SMTP_PASS
      },
      connectionTimeout: REQUEST_TIMEOUT_MS,
      greetingTimeout: REQUEST_TIMEOUT_MS,
      socketTimeout: REQUEST_TIMEOUT_MS
    });
  }

  return gmailTransporter;
}

function getConfiguredEmailProvider() {
  const explicitProvider = (process.env.EMAIL_PROVIDER || '').trim().toLowerCase();

  if (explicitProvider) {
    return explicitProvider;
  }

  if (GMAIL_SMTP_USER && GMAIL_SMTP_PASS) {
    return 'gmail';
  }

  return !IS_PRODUCTION ? 'mock' : '';
}

export function normalizeEmailDestination(email) {
  if (typeof email !== 'string') {
    return '';
  }

  return email.trim().toLowerCase();
}

export function isValidEmailDestination(email) {
  return EMAIL_REGEX.test(email);
}

export function normalizeE164Phone(phone) {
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

  if (digits.length === 10) {
    return `+91${digits}`;
  }

  if (digits.length >= 8 && digits.length <= 15) {
    return `+${digits}`;
  }

  return '';
}

export function isValidE164Phone(phone) {
  return E164_REGEX.test(phone);
}

export function sanitizeDispatchRequest(payload = {}) {
  const otp = typeof payload.otp === 'string' ? payload.otp.trim() : '';
  const email = normalizeEmailDestination(payload.email);
  const phone = normalizeE164Phone(payload.phone);
  const purpose = payload.purpose === 'signup' ? 'signup' : 'login';
  const expiresInSeconds = Number(payload.expiresInSeconds || 300);
  const sessionId =
    typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
  const transactionId =
    typeof payload.transactionId === 'string' && payload.transactionId.trim()
      ? payload.transactionId.trim()
      : randomUUID();
  const deliveryId =
    typeof payload.deliveryId === 'string' && payload.deliveryId.trim()
      ? payload.deliveryId.trim()
      : randomUUID();
  const idempotencyKey =
    typeof payload.idempotencyKey === 'string' && payload.idempotencyKey.trim()
      ? payload.idempotencyKey.trim()
      : `${sessionId || 'otp'}:${deliveryId}`;

  const errors = [];

  if (!/^\d{6}$/.test(otp)) {
    errors.push({
      field: 'otp',
      code: 'invalid_otp_payload',
      message: 'OTP must be exactly 6 numeric digits.'
    });
  }

  if (!email && !phone) {
    errors.push({
      field: 'destination',
      code: 'missing_destination',
      message: 'At least one email or phone destination is required.'
    });
  }

  if (payload.email && !email) {
    errors.push({
      field: 'email',
      code: 'invalid_email_destination',
      message: 'Email destination is malformed.'
    });
  }

  if (email && !isValidEmailDestination(email)) {
    errors.push({
      field: 'email',
      code: 'invalid_email_destination',
      message: 'Email destination is malformed.'
    });
  }

  if (payload.phone && !phone) {
    errors.push({
      field: 'phone',
      code: 'invalid_phone_destination',
      message: 'Phone destination must be E.164 compatible.'
    });
  }

  if (phone && !isValidE164Phone(phone)) {
    errors.push({
      field: 'phone',
      code: 'invalid_phone_destination',
      message: 'Phone destination must be E.164 compatible.'
    });
  }

  return {
    otp,
    email,
    phone,
    purpose,
    expiresInSeconds,
    sessionId,
    transactionId,
    deliveryId,
    idempotencyKey,
    errors
  };
}

export function validateProviderConfigurationAtStartup() {
  const issues = [];
  const emailProvider = getConfiguredEmailProvider();
  const emailFallbackProvider = (
    process.env.EMAIL_FALLBACK_PROVIDER || ''
  ).trim().toLowerCase();

  if (!SUPPORTED_EMAIL_PROVIDERS.has(emailProvider)) {
    issues.push(`EMAIL_PROVIDER=${emailProvider} is not supported. Use gmail or mock.`);
  }

  if (
    emailFallbackProvider &&
    !SUPPORTED_EMAIL_PROVIDERS.has(emailFallbackProvider)
  ) {
    issues.push(
      `EMAIL_FALLBACK_PROVIDER=${emailFallbackProvider} is not supported. Use gmail or mock.`
    );
  }

  if (emailProvider === 'gmail') {
    if (!GMAIL_SMTP_USER) {
      issues.push('GMAIL_SMTP_USER is required when EMAIL_PROVIDER=gmail.');
    } else if (
      !isValidEmailDestination(normalizeEmailDestination(GMAIL_SMTP_USER))
    ) {
      issues.push('GMAIL_SMTP_USER must be a valid Gmail address.');
    }

    if (!GMAIL_SMTP_PASS) {
      issues.push(
        'GMAIL_SMTP_PASS is required when EMAIL_PROVIDER=gmail. Use a Gmail app password.'
      );
    }

    if (!Number.isFinite(GMAIL_SMTP_PORT) || GMAIL_SMTP_PORT <= 0) {
      issues.push('GMAIL_SMTP_PORT must be a valid SMTP port number.');
    }

    if (!isValidEmailDestination(normalizeEmailDestination(GMAIL_FROM_EMAIL))) {
      issues.push('GMAIL_FROM_EMAIL must be a valid sender email address.');
    }
  }

  if (issues.length === 0) {
    return;
  }

  const error = new Error(`Startup Error: ${issues.join(' ')}`);
  error.code = 'notification_service_startup_error';
  error.statusCode = 500;
  throw error;
}

function buildOtpMessage({ otp, purpose, expiresInSeconds }) {
  const action =
    purpose === 'signup' ? 'complete your sign-up' : 'finish your sign-in';
  const expiresInMinutes = Math.max(Math.round(expiresInSeconds / 60), 1);

  return {
    subject: `Spot hai OTP for ${purpose === 'signup' ? 'sign-up' : 'sign-in'}`,
    sms: `Spot hai: Your OTP is ${otp}. Use it to ${action}. It expires in ${expiresInMinutes} minute(s).`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#F8FAFC;background:#140122;padding:32px 24px">
        <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,0.08);border-radius:20px;background:#1A0232;padding:32px">
          <p style="margin:0 0 12px;color:#FFC92C;font-size:12px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase">
            Spot hai Support
          </p>
          <h2 style="margin:0 0 12px;color:#FFFFFF;font-size:28px">Your verification code</h2>
          <p style="margin:0 0 18px;color:#CBD5E1">Use the OTP below to ${action}.</p>
          <div style="display:inline-block;border-radius:18px;background:#FFC92C;color:#140122;font-size:34px;font-weight:800;letter-spacing:10px;padding:16px 24px;margin:8px 0 18px">
            ${otp}
          </div>
          <p style="margin:0;color:#CBD5E1">This OTP expires in ${expiresInMinutes} minute(s).</p>
          <p style="margin:18px 0 0;color:#94A3B8;font-size:13px">If you did not request this code, you can safely ignore this email.</p>
        </div>
      </div>
    `
  };
}

class MockSmsProvider {
  constructor(name = 'mock-sms') {
    this.name = name;
  }

  async sendOtp(payload) {
    const providerMessageId = `mock-sms-${randomUUID()}`;

    logDeliveryEvent(
      payload.transactionId,
      'sms',
      this.name,
      'SUCCESS',
      {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        destination: payload.phone,
        providerMessageId
      }
    );

    return {
      provider: this.name,
      channel: 'sms',
      destination: payload.phone,
      providerMessageId,
      timestamp: nowIsoString(),
      fallbackUsed: this.name !== 'mock-sms'
    };
  }
}

class MockEmailProvider {
  constructor(name = 'mock-email') {
    this.name = name;
  }

  async sendOtp(payload) {
    const providerMessageId = `mock-email-${randomUUID()}`;

    logDeliveryEvent(
      payload.transactionId,
      'email',
      this.name,
      'SUCCESS',
      {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        destination: payload.email,
        providerMessageId
      }
    );

    return {
      provider: this.name,
      channel: 'email',
      destination: payload.email,
      providerMessageId,
      timestamp: nowIsoString(),
      fallbackUsed: this.name !== 'mock-email'
    };
  }
}

class TwilioSmsProvider {
  constructor() {
    this.name = 'twilio';
  }

  async sendOtp(payload) {
    const accountSid = TWILIO_ACCOUNT_SID;
    const authToken = TWILIO_AUTH_TOKEN;
    const from = normalizeE164Phone(TWILIO_FROM_NUMBER);

    if (!accountSid || !authToken || !from || !isValidE164Phone(from)) {
      throw createNotificationError(
        'twilio_not_configured',
        'Twilio credentials or sender number are not configured.',
        500,
        { provider: this.name, countTowardCircuit: false }
      );
    }

    const message = buildOtpMessage(payload).sms;
    const body = new URLSearchParams({
      To: payload.phone,
      From: from,
      Body: message
    });

    let response;
    try {
      response = await fetchWithTimeout(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body
        }
      );
    } catch (error) {
      if (error.name === 'AbortError') {
        throw createNotificationError(
          'provider_timeout',
          'Twilio request timed out.',
          503,
          { provider: this.name }
        );
      }

      throw createNotificationError(
        'provider_network_error',
        'Twilio request failed before a response was received.',
        503,
        { provider: this.name }
      );
    }

    const providerPayload = await parseProviderResponse(response);
    if (!response.ok) {
      throw createNotificationError(
        'provider_rejected',
        providerPayload?.message || 'Twilio rejected the OTP send request.',
        503,
        {
          provider: this.name,
          providerStatus: response.status
        }
      );
    }

    return {
      provider: this.name,
      channel: 'sms',
      destination: payload.phone,
      providerMessageId: providerPayload?.sid || `twilio-${randomUUID()}`,
      timestamp: nowIsoString(),
      fallbackUsed: false
    };
  }
}

class Msg91SmsProvider {
  constructor() {
    this.name = 'msg91';
  }

  async sendOtp(payload) {
    const authKey = MSG91_AUTH_KEY;
    const templateId = MSG91_TEMPLATE_ID;

    if (!authKey || !templateId) {
      throw createNotificationError(
        'msg91_not_configured',
        'MSG91 credentials are not configured.',
        500,
        { provider: this.name, countTowardCircuit: false }
      );
    }

    let response;
    try {
      response = await fetchWithTimeout('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          authkey: authKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mobile: payload.phone,
          otp: payload.otp,
          template_id: templateId,
          purpose: payload.purpose,
          expiresInSeconds: payload.expiresInSeconds
        })
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw createNotificationError(
          'provider_timeout',
          'MSG91 request timed out.',
          503,
          { provider: this.name }
        );
      }

      throw createNotificationError(
        'provider_network_error',
        'MSG91 request failed before a response was received.',
        503,
        { provider: this.name }
      );
    }

    const providerPayload = await parseProviderResponse(response);
    if (!response.ok) {
      throw createNotificationError(
        'provider_rejected',
        providerPayload?.message || 'MSG91 rejected the OTP send request.',
        503,
        {
          provider: this.name,
          providerStatus: response.status
        }
      );
    }

    return {
      provider: this.name,
      channel: 'sms',
      destination: payload.phone,
      providerMessageId:
        providerPayload?.request_id ||
        providerPayload?.message ||
        `msg91-${randomUUID()}`,
      timestamp: nowIsoString(),
      fallbackUsed: false
    };
  }
}

class GmailSmtpEmailProvider {
  constructor() {
    this.name = 'gmail';
  }

  async sendOtp(payload) {
    const smtpUser = normalizeEmailDestination(GMAIL_SMTP_USER);
    const from = normalizeEmailDestination(GMAIL_FROM_EMAIL);

    if (
      !smtpUser ||
      !GMAIL_SMTP_PASS ||
      !isValidEmailDestination(smtpUser) ||
      !from ||
      !isValidEmailDestination(from)
    ) {
      throw createNotificationError(
        'gmail_not_configured',
        'Gmail SMTP credentials or sender email are not configured.',
        500,
        { provider: this.name, countTowardCircuit: false }
      );
    }

    const message = buildOtpMessage(payload);
    const transporter = getGmailTransporter();

    try {
      const info = await transporter.sendMail({
        from: {
          address: from,
          name: GMAIL_FROM_NAME
        },
        to: payload.email,
        subject: message.subject,
        text: message.sms,
        html: message.html
      });

      return {
        provider: this.name,
        channel: 'email',
        destination: payload.email,
        providerMessageId: info.messageId || `gmail-${randomUUID()}`,
        timestamp: nowIsoString(),
        fallbackUsed: false
      };
    } catch (error) {
      if (error.code === 'EAUTH') {
        throw createNotificationError(
          'gmail_auth_failed',
          'Gmail SMTP authentication failed. Check GMAIL_SMTP_USER and GMAIL_SMTP_PASS.',
          500,
          {
            provider: this.name,
            countTowardCircuit: false
          }
        );
      }

      if (error.code === 'ETIMEDOUT') {
        throw createNotificationError(
          'provider_timeout',
          'Gmail SMTP request timed out.',
          503,
          { provider: this.name }
        );
      }

      if (
        ['ECONNECTION', 'ESOCKET', 'ECONNRESET', 'ENOTFOUND', 'EHOSTUNREACH'].includes(
          error.code
        )
      ) {
        throw createNotificationError(
          'provider_network_error',
          'Gmail SMTP request failed before a response was received.',
          503,
          { provider: this.name }
        );
      }

      console.error('[notification-service][gmail] delivery failed', {
        destination: payload.email,
        fromEmail: from,
        providerStatus: error.responseCode || null,
        code: error.code || 'gmail_delivery_failed',
        message: error.message,
        providerResponseBody: error.response || null
      });

      throw createNotificationError(
        'provider_rejected',
        error.response || error.message || 'Gmail SMTP rejected the OTP send request.',
        503,
        {
          provider: this.name,
          providerStatus: error.responseCode || null
        }
      );
    }
  }
}

function resolveProviderInstance(providerName, channel, allowMockProvider) {
  if (channel === 'sms') {
    switch (providerName) {
      case 'twilio':
        return new TwilioSmsProvider();
      case 'msg91':
        return new Msg91SmsProvider();
      case 'mock':
        return allowMockProvider ? new MockSmsProvider() : null;
      default:
        return null;
    }
  }

  switch (providerName) {
    case 'gmail':
      return new GmailSmtpEmailProvider();
    case 'mock':
      return allowMockProvider ? new MockEmailProvider() : null;
    default:
      return null;
  }
}

function buildProviderList(channel) {
  const primaryEnv =
    channel === 'sms'
      ? process.env.SMS_PROVIDER || (!IS_PRODUCTION ? 'mock' : '')
      : getConfiguredEmailProvider();
  const fallbackEnv =
    channel === 'sms'
      ? process.env.SMS_FALLBACK_PROVIDER || ''
      : process.env.EMAIL_FALLBACK_PROVIDER || '';
  const forceGmailPrimary = channel === 'email' && primaryEnv === 'gmail';
  const allowMockProvider =
    !forceGmailPrimary &&
    (ALLOW_CONSOLE_FALLBACK ||
      primaryEnv === 'mock' ||
      fallbackEnv === 'mock' ||
      (!IS_PRODUCTION && !primaryEnv));

  const explicitProviders = [primaryEnv, fallbackEnv]
    .filter(Boolean)
    .filter((providerName) => !(forceGmailPrimary && providerName === 'mock'));
  const rotationDefaults =
    channel === 'sms' ? ['twilio', 'msg91'] : ['gmail'];
  const providerNames = [...new Set([...explicitProviders, ...rotationDefaults])];

  if (allowMockProvider) {
    providerNames.push('mock');
  }

  return providerNames
    .map((providerName) =>
      resolveProviderInstance(providerName, channel, allowMockProvider)
    )
    .filter(Boolean);
}

async function dispatchChannel(channel, payload, destinationKey) {
  const providers = buildProviderList(channel);
  const failures = [];

  if (providers.length === 0) {
    throw createNotificationError(
      'provider_not_configured',
      `No ${channel} providers are configured.`,
      503,
      { channel }
    );
  }

  for (const provider of providers) {
    if (isCircuitOpen(provider.name)) {
      const state = getCircuitState(provider.name);
      logDeliveryEvent(payload.transactionId, channel, provider.name, 'SKIPPED', {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        reason: 'circuit_open',
        openUntil: state.openUntil
      });
      continue;
    }

    try {
      logDeliveryEvent(payload.transactionId, channel, provider.name, 'ATTEMPT', {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        destination: payload[destinationKey]
      });

      const result = await provider.sendOtp(payload);
      recordProviderSuccess(provider.name);
      return result;
    } catch (error) {
      recordProviderFailure(provider.name, error.countTowardCircuit !== false);
      failures.push({
        provider: provider.name,
        code: error.code || 'provider_failure',
        message: error.message,
        statusCode: error.statusCode || 503
      });

      logDeliveryEvent(payload.transactionId, channel, provider.name, 'FAILED', {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        destination: payload[destinationKey],
        error: error.code || 'provider_failure',
        message: error.message
      });
    }
  }

  throw createNotificationError(
    'provider_exhausted',
    `All configured ${channel} providers failed to deliver the OTP.`,
    503,
    {
      channel,
      failures
    }
  );
}

export async function dispatchOtpNotifications(payload) {
  const deliveries = [];
  const failures = [];

  if (payload.phone) {
    try {
      deliveries.push(await dispatchChannel('sms', payload, 'phone'));
    } catch (error) {
      failures.push({
        channel: 'sms',
        code: error.code || 'provider_exhausted',
        message: error.message,
        failures: error.failures || []
      });
    }
  }

  if (payload.email) {
    try {
      deliveries.push(await dispatchChannel('email', payload, 'email'));
    } catch (error) {
      failures.push({
        channel: 'email',
        code: error.code || 'provider_exhausted',
        message: error.message,
        failures: error.failures || []
      });
    }
  }

  if (failures.length > 0) {
    throw createNotificationError(
      'provider_exhausted',
      'One or more OTP delivery channels could not be dispatched.',
      503,
      {
        failures,
        deliveries
      }
    );
  }

  return deliveries;
}
