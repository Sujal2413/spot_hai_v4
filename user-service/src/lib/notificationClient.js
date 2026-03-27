import nodemailer from 'nodemailer';
import { normalizeEmail, normalizePhone } from './identity.js';

const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:4005';
const NOTIFICATION_REQUEST_TIMEOUT_MS = Number(
  process.env.NOTIFICATION_REQUEST_TIMEOUT_MS || 6500
);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ALLOW_LOCAL_FALLBACK =
  !IS_PRODUCTION &&
  process.env.ALLOW_NOTIFICATION_CONSOLE_FALLBACK !== 'false';
const GMAIL_SMTP_HOST = process.env.GMAIL_SMTP_HOST?.trim() || 'smtp.gmail.com';
const GMAIL_SMTP_PORT = Number(process.env.GMAIL_SMTP_PORT || 465);
const GMAIL_SMTP_SECURE =
  typeof process.env.GMAIL_SMTP_SECURE === 'string'
    ? process.env.GMAIL_SMTP_SECURE.trim() === 'true'
    : GMAIL_SMTP_PORT === 465;
const GMAIL_SMTP_USER = normalizeEmail(process.env.GMAIL_SMTP_USER || '');
const GMAIL_SMTP_PASS = process.env.GMAIL_SMTP_PASS?.trim() || '';
const GMAIL_FROM_EMAIL = normalizeEmail(process.env.GMAIL_FROM_EMAIL || GMAIL_SMTP_USER);
const GMAIL_FROM_NAME =
  process.env.GMAIL_FROM_NAME?.trim() || 'Spot hai Support';

let gmailTransporter = null;

function createDispatchError(code, message, details = {}) {
  const error = new Error(message);
  error.code = code;
  Object.assign(error, details);
  return error;
}

function isValidEmailDestination(email) {
  return EMAIL_REGEX.test(email);
}

function hasGmailSmtpConfiguration() {
  return (
    isValidEmailDestination(GMAIL_SMTP_USER) &&
    Boolean(GMAIL_SMTP_PASS) &&
    isValidEmailDestination(GMAIL_FROM_EMAIL) &&
    Number.isFinite(GMAIL_SMTP_PORT) &&
    GMAIL_SMTP_PORT > 0
  );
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
      connectionTimeout: NOTIFICATION_REQUEST_TIMEOUT_MS,
      greetingTimeout: NOTIFICATION_REQUEST_TIMEOUT_MS,
      socketTimeout: NOTIFICATION_REQUEST_TIMEOUT_MS
    });
  }

  return gmailTransporter;
}

function buildOtpMessage({ otp, purpose, expiresInSeconds }) {
  const action =
    purpose === 'signup' ? 'complete your sign-up' : 'finish your sign-in';
  const expiresInMinutes = Math.max(Math.round((expiresInSeconds || 300) / 60), 1);

  return {
    subject: `Spot hai OTP for ${purpose === 'signup' ? 'sign-up' : 'sign-in'}`,
    text: `Spot hai: Your OTP is ${otp}. Use it to ${action}. It expires in ${expiresInMinutes} minute(s).`,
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

async function sendEmailViaGmail(payload) {
  if (!hasGmailSmtpConfiguration()) {
    return null;
  }

  const message = buildOtpMessage(payload);

  try {
    const info = await getGmailTransporter().sendMail({
      from: {
        address: GMAIL_FROM_EMAIL,
        name: GMAIL_FROM_NAME
      },
      to: payload.email,
      subject: message.subject,
      text: message.text,
      html: message.html
    });

    console.info(`[${payload.transactionId}] [email] [gmail-smtp-fallback] [SUCCESS]`, {
      sessionId: payload.sessionId,
      deliveryId: payload.deliveryId,
      to: payload.email,
      providerMessageId: info.messageId || `gmail-${payload.deliveryId}`,
      purpose: payload.purpose
    });

    return {
      channel: 'email',
      provider: 'gmail-smtp-fallback',
      destination: payload.email,
      fallbackUsed: true,
      providerMessageId: info.messageId || `gmail-${payload.deliveryId}`,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error(`[${payload.transactionId}] [email] [gmail-smtp-fallback] [FAILED]`, {
      sessionId: payload.sessionId,
      deliveryId: payload.deliveryId,
      to: payload.email,
      code: error.code || 'gmail_delivery_failed',
      message: error.message,
      providerStatus: error.responseCode || null
    });

    if (error.code === 'EAUTH') {
      throw createDispatchError(
        'gmail_auth_failed',
        'Gmail SMTP authentication failed. Check GMAIL_SMTP_USER and GMAIL_SMTP_PASS.',
        {
          statusCode: 500
        }
      );
    }

    if (error.code === 'ETIMEDOUT') {
      throw createDispatchError('gmail_timeout', 'Gmail SMTP request timed out.', {
        statusCode: 503
      });
    }

    if (
      ['ECONNECTION', 'ESOCKET', 'ECONNRESET', 'ENOTFOUND', 'EHOSTUNREACH'].includes(
        error.code
      )
    ) {
      throw createDispatchError(
        'gmail_network_error',
        'Gmail SMTP request failed before a response was received.',
        {
          statusCode: 503
        }
      );
    }

    throw createDispatchError(
      'gmail_delivery_failed',
      error.response || error.message || 'Gmail SMTP rejected the OTP send request.',
      {
        statusCode: 503
      }
    );
  }
}

async function localFallbackDispatch(payload) {
  const deliveries = [];

  if (payload.email) {
    const gmailDelivery = await sendEmailViaGmail(payload);

    if (gmailDelivery) {
      deliveries.push(gmailDelivery);
    } else {
      console.info(`[${payload.transactionId}] [email] [local-console-fallback] [SUCCESS]`, {
        sessionId: payload.sessionId,
        deliveryId: payload.deliveryId,
        to: payload.email,
        otp: payload.otp,
        purpose: payload.purpose
      });
      deliveries.push({
        channel: 'email',
        provider: 'local-console-fallback',
        destination: payload.email,
        fallbackUsed: true,
        providerMessageId: `local-email-${payload.deliveryId}`,
        timestamp: new Date().toISOString()
      });
    }
  }

  if (payload.phone) {
    console.info(`[${payload.transactionId}] [sms] [local-console-fallback] [SUCCESS]`, {
      sessionId: payload.sessionId,
      deliveryId: payload.deliveryId,
      to: payload.phone,
      otp: payload.otp,
      purpose: payload.purpose
    });
    deliveries.push({
      channel: 'sms',
      provider: 'local-console-fallback',
      destination: payload.phone,
      fallbackUsed: true,
      providerMessageId: `local-sms-${payload.deliveryId}`,
      timestamp: new Date().toISOString()
    });
  }

  return {
    success: true,
    transactionId: payload.transactionId,
    deliveryId: payload.deliveryId,
    deliveries
  };
}

export async function dispatchOtp(payload) {
  const normalizedPayload = {
    ...payload,
    email: normalizeEmail(payload.email),
    phone: normalizePhone(payload.phone)
  };
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), NOTIFICATION_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${NOTIFICATION_SERVICE_URL}/internal/otp/dispatch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': normalizedPayload.idempotencyKey,
        'X-Transaction-Id': normalizedPayload.transactionId
      },
      body: JSON.stringify(normalizedPayload),
      signal: controller.signal
    });
    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.warn(
        `[${payload.transactionId}] [dispatch] [notification-service] [REJECTED]`,
        {
          sessionId: normalizedPayload.sessionId,
          deliveryId: normalizedPayload.deliveryId,
          notificationServiceUrl: NOTIFICATION_SERVICE_URL,
          statusCode: response.status,
          error: responseBody.error,
          message: responseBody.message
        }
      );

      throw createDispatchError(
        `notification_service_${response.status}`,
        responseBody.message || 'Notification service rejected the OTP dispatch.',
        {
          statusCode: response.status,
          responseBody
        }
      );
    }

    return responseBody;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.warn(
        `[${payload.transactionId}] [dispatch] [notification-service] [TIMEOUT]`,
        {
          sessionId: normalizedPayload.sessionId,
          deliveryId: normalizedPayload.deliveryId,
          timeoutMs: NOTIFICATION_REQUEST_TIMEOUT_MS
        }
      );

      if (ALLOW_LOCAL_FALLBACK) {
        console.warn(
          '[user-service] notification service timed out, using explicit local fallback'
        );
        return localFallbackDispatch(normalizedPayload);
      }

      throw createDispatchError(
        'notification_dispatch_timeout',
        'Notification service timed out before confirming OTP delivery.',
        {
          statusCode: 504,
          notificationServiceUrl: NOTIFICATION_SERVICE_URL
        }
      );
    }

    if (ALLOW_LOCAL_FALLBACK) {
      console.warn(
        '[user-service] notification service unavailable, using explicit local fallback',
        error
      );
      return localFallbackDispatch(normalizedPayload);
    }

    console.error(
      `[${payload.transactionId}] [dispatch] [notification-service] [FAILED]`,
      {
        sessionId: normalizedPayload.sessionId,
        deliveryId: normalizedPayload.deliveryId,
        notificationServiceUrl: NOTIFICATION_SERVICE_URL,
        error: error.code || 'notification_dispatch_failed',
        message: error.message
      }
    );

    throw createDispatchError(
      error.code || 'notification_dispatch_failed',
      error.message || 'Notification service is unavailable.',
      {
        statusCode: error.statusCode || 503,
        responseBody: error.responseBody
      }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
