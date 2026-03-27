import './loadEnv.js';
import { createHash } from 'node:crypto';
import express from 'express';
import {
  dispatchOtpNotifications,
  sanitizeDispatchRequest,
  validateProviderConfigurationAtStartup
} from './lib/providers.js';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4005);
const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000;

const app = express();
const idempotencyCache = new Map();

validateProviderConfigurationAtStartup();

app.use(express.json());

function cleanupIdempotencyCache() {
  for (const [key, entry] of idempotencyCache.entries()) {
    if (entry.expiresAt <= Date.now()) {
      idempotencyCache.delete(key);
    }
  }
}

function buildPayloadHash(payload) {
  return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'notification-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/notifications', (_req, res) => {
  res.json([
    { id: 'note-1', type: 'warning', message: '2 overstays require review.' },
    { id: 'note-2', type: 'info', message: 'Airport deck pricing changes go live at 6 PM.' }
  ]);
});

app.post('/internal/otp/dispatch', async (req, res, next) => {
  try {
    cleanupIdempotencyCache();
    const requestPayload = sanitizeDispatchRequest({
      ...req.body,
      idempotencyKey: req.get('Idempotency-Key') || req.body?.idempotencyKey,
      transactionId: req.get('X-Transaction-Id') || req.body?.transactionId
    });
    req.dispatchContext = requestPayload;

    if (requestPayload.errors.length > 0) {
      res.status(422).json({
        error: 'invalid_dispatch_payload',
        message: 'OTP dispatch payload is malformed.',
        validationErrors: requestPayload.errors,
        transactionId: requestPayload.transactionId,
        deliveryId: requestPayload.deliveryId
      });
      return;
    }

    const payloadHash = buildPayloadHash({
      otp: requestPayload.otp,
      email: requestPayload.email,
      phone: requestPayload.phone,
      purpose: requestPayload.purpose,
      expiresInSeconds: requestPayload.expiresInSeconds,
      sessionId: requestPayload.sessionId
    });
    const cachedEntry = idempotencyCache.get(requestPayload.idempotencyKey);

    if (cachedEntry) {
      if (cachedEntry.payloadHash !== payloadHash) {
        res.status(409).json({
          error: 'idempotency_conflict',
          message: 'The same idempotency key was reused with a different payload.',
          transactionId: requestPayload.transactionId,
          deliveryId: requestPayload.deliveryId
        });
        return;
      }

      res.status(cachedEntry.statusCode).json({
        ...cachedEntry.response,
        idempotentReplay: true
      });
      return;
    }

    const deliveries = await dispatchOtpNotifications(requestPayload);
    const responsePayload = {
      success: true,
      transactionId: requestPayload.transactionId,
      sessionId: requestPayload.sessionId,
      deliveryId: requestPayload.deliveryId,
      deliveries
    };

    idempotencyCache.set(requestPayload.idempotencyKey, {
      payloadHash,
      statusCode: 200,
      response: responsePayload,
      expiresAt: Date.now() + IDEMPOTENCY_TTL_MS
    });

    res.json(responsePayload);
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error('[notification-service] request failed', error);
  const statusCode = error.statusCode || 500;
  const transactionId = _req.dispatchContext?.transactionId;
  const deliveryId = _req.dispatchContext?.deliveryId;
  const sessionId = _req.dispatchContext?.sessionId;

  res.status(statusCode).json({
    error:
      error.code ||
      (statusCode === 503
        ? 'provider_exhausted'
        : 'notification_service_error'),
    message:
      error.message ||
      (statusCode === 503
        ? 'All OTP providers are currently unavailable.'
        : 'Unable to send the OTP right now.'),
    transactionId,
    deliveryId,
    sessionId,
    failures: error.failures || undefined,
    deliveries: error.deliveries || undefined
  });
});

app.listen(PORT, HOST, () => {
  console.log(`notification-service listening on http://${HOST}:${PORT}`);
});
