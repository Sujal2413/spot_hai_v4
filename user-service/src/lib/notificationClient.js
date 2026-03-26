import { normalizeEmail, normalizePhone } from './identity.js';

const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:4005';
const NOTIFICATION_REQUEST_TIMEOUT_MS = Number(
  process.env.NOTIFICATION_REQUEST_TIMEOUT_MS || 6500
);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ALLOW_CONSOLE_FALLBACK =
  !IS_PRODUCTION &&
  process.env.ALLOW_NOTIFICATION_CONSOLE_FALLBACK !== 'false';

function createDispatchError(code, message, details = {}) {
  const error = new Error(message);
  error.code = code;
  Object.assign(error, details);
  return error;
}

async function localFallbackDispatch(payload) {
  const deliveries = [];

  if (payload.email) {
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
    email: normalizeEmail(typeof payload.email === 'string' ? payload.email : ''),
    phone: normalizePhone(typeof payload.phone === 'string' ? payload.phone : '')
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

      throw createDispatchError(
        'notification_dispatch_timeout',
        'Notification service timed out before confirming OTP delivery.',
        {
          statusCode: 504,
          notificationServiceUrl: NOTIFICATION_SERVICE_URL
        }
      );
    }

    if (ALLOW_CONSOLE_FALLBACK) {
      console.warn(
        '[user-service] notification service unavailable, using explicit console fallback',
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
