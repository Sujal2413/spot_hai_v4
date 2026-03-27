import { randomUUID } from 'node:crypto';
import express from 'express';
import { dispatchOtp } from '../lib/notificationClient.js';
import {
  authenticateAccount,
  createPasswordRecord,
  findAccountByEmail,
  registerAccount,
  validatePassword
} from '../lib/accountStore.js';
import {
  buildUserProfile,
  isValidE164Phone,
  isValidEmail,
  normalizeEmail,
  normalizePhone
} from '../lib/identity.js';
import { issueTokenPair, verifyJwt } from '../lib/jwt.js';
import {
  applyOtpChallenge,
  createOtpSession,
  getOtpSessionSummary,
  invalidateOtpSession,
  resendOtpSession,
  rotateRefreshSession,
  storeRefreshSession,
  verifyOtpSession
} from '../lib/otpStore.js';
import { createOtpChallenge, isOtpFormatValid } from '../lib/otp.js';

const router = express.Router();
const INCLUDE_OTP_PREVIEW =
  process.env.NODE_ENV !== 'production' &&
  process.env.INCLUDE_OTP_PREVIEW !== 'false';
const INCLUDE_DELIVERY_DIAGNOSTICS =
  process.env.NODE_ENV !== 'production' &&
  process.env.INCLUDE_DELIVERY_DIAGNOSTICS !== 'false';

function extractPassword(body = {}) {
  return typeof body.password === 'string' ? body.password : '';
}

function withOtpPreview(payload, otp) {
  if (!INCLUDE_OTP_PREVIEW) {
    return payload;
  }

  return {
    ...payload,
    otpPreview: otp
  };
}

function isMockDeliveryProvider(provider) {
  return provider === 'mock-email' || provider === 'mock-sms' || provider === 'local-console-fallback';
}

function withDeliveryDiagnostics(payload, dispatchResult) {
  if (!INCLUDE_DELIVERY_DIAGNOSTICS) {
    return payload;
  }

  const deliveries = Array.isArray(dispatchResult?.deliveries)
    ? dispatchResult.deliveries
    : [];

  if (deliveries.length === 0) {
    return payload;
  }

  return {
    ...payload,
    deliveryDiagnostics: deliveries.map((delivery) => ({
      channel: delivery?.channel === 'sms' ? 'sms' : 'email',
      provider: typeof delivery?.provider === 'string' ? delivery.provider : 'unknown',
      fallbackUsed: Boolean(delivery?.fallbackUsed),
      mocked: isMockDeliveryProvider(delivery?.provider)
    }))
  };
}

function withOtpDebug(payload, otp, dispatchResult) {
  return withDeliveryDiagnostics(withOtpPreview(payload, otp), dispatchResult);
}

function sanitizeRequestProfile(body = {}) {
  return {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    email: normalizeEmail(body.email),
    phone: normalizePhone(body.phone),
    vehicleNumber:
      typeof body.vehicleNumber === 'string' ? body.vehicleNumber.trim().toUpperCase() : ''
  };
}

function validateProfileDestinations(body, profile) {
  const rawEmail = typeof body?.email === 'string' ? body.email.trim() : '';
  const rawPhone = typeof body?.phone === 'string' ? body.phone.trim() : '';

  if (rawEmail && (!profile.email || !isValidEmail(profile.email))) {
    return {
      ok: false,
      status: 422,
      payload: {
        error: 'invalid_email',
        message: 'Email address is malformed.'
      }
    };
  }

  if (rawPhone && (!profile.phone || !isValidE164Phone(profile.phone))) {
    return {
      ok: false,
      status: 422,
      payload: {
        error: 'invalid_phone',
        message: 'Phone number must be E.164 compatible.'
      }
    };
  }

  return { ok: true };
}

function validateAuthStart(body, profile) {
  const purpose = body?.purpose === 'signup' ? 'signup' : 'login';
  const role =
    body?.role === 'operator' || body?.role === 'admin' ? body.role : 'user';

  if (!profile.email && !profile.phone) {
    return {
      ok: false,
      status: 400,
      payload: {
        error: 'missing_contact',
        message: 'Provide at least one email or mobile number to receive the OTP.'
      }
    };
  }

  if (purpose === 'signup' && (!profile.email || !profile.phone)) {
    return {
      ok: false,
      status: 400,
      payload: {
        error: 'missing_signup_contact',
        message: 'Sign-up requires both email and mobile number for OTP delivery.'
      }
    };
  }

  return {
    ok: true,
    purpose,
    role
  };
}

function validateSignupPassword(body) {
  const passwordValidation = validatePassword(extractPassword(body));

  if (!passwordValidation.ok) {
    return {
      ok: false,
      status: passwordValidation.error === 'missing_password' ? 400 : 422,
      payload: {
        error: passwordValidation.error,
        message: passwordValidation.message
      }
    };
  }

  return {
    ok: true,
    password: passwordValidation.password
  };
}

function logOtpDispatchFailure({
  sessionId,
  transactionId,
  deliveryId,
  phase,
  error
}) {
  console.error('[auth][otp-dispatch]', {
    sessionId,
    transactionId,
    deliveryId,
    phase,
    status: 'failed',
    code: error.code || 'otp_delivery_failed',
    statusCode: error.statusCode || 503,
    message: error.message,
    failures: error.responseBody?.failures || error.failures,
    notificationServiceUrl:
      error.notificationServiceUrl || process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:4005'
  });
}

function resolveOtpDeliveryFailureMessage(error, fallbackMessage) {
  const topLevelFailures = error.responseBody?.failures || error.failures || [];
  const emailFailure = topLevelFailures.find((failure) => failure.channel === 'email');
  const providerFailure = emailFailure?.failures?.[0];

  if (providerFailure?.message) {
    return `Email provider error: ${providerFailure.message}`;
  }

  if (emailFailure?.message) {
    return `Email provider error: ${emailFailure.message}`;
  }

  return (
    error.responseBody?.message ||
    error.message ||
    fallbackMessage
  );
}

router.post('/login', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const role =
      req.body?.role === 'operator' || req.body?.role === 'admin'
        ? req.body.role
        : 'user';
    const passwordValidation = validatePassword(extractPassword(req.body));

    if (!email) {
      res.status(400).json({
        error: 'missing_email',
        message: 'Email address is required.'
      });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(422).json({
        error: 'invalid_email',
        message: 'Email address is malformed.'
      });
      return;
    }

    if (!passwordValidation.ok) {
      res.status(passwordValidation.error === 'missing_password' ? 400 : 422).json({
        error: passwordValidation.error,
        message: passwordValidation.message
      });
      return;
    }

    const authentication = authenticateAccount({
      email,
      password: passwordValidation.password,
      role
    });

    if (!authentication.ok) {
      res.status(authentication.error === 'role_mismatch' ? 403 : 401).json({
        error: authentication.error,
        message: authentication.message
      });
      return;
    }

    const tokens = issueTokenPair(authentication.user);

    storeRefreshSession({
      tokenId: tokens.refreshTokenId,
      userId: authentication.user.id,
      role: authentication.user.role,
      expiresAt: tokens.refreshTokenExpiresAt
    });

    res.json({
      status: 'authenticated',
      role: authentication.user.role,
      user: authentication.user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      accessTokenExpiresAt: tokens.accessTokenExpiresAt,
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt
    });
  } catch (error) {
    next(error);
  }
});

router.post('/request-otp', async (req, res, next) => {
  try {
    const profile = sanitizeRequestProfile(req.body);
    const profileValidation = validateProfileDestinations(req.body, profile);
    if (!profileValidation.ok) {
      res.status(profileValidation.status).json(profileValidation.payload);
      return;
    }

    const validation = validateAuthStart(req.body, profile);

    if (!validation.ok) {
      res.status(validation.status).json(validation.payload);
      return;
    }

    let accountDraft = null;

    if (validation.purpose === 'signup') {
      const passwordCheck = validateSignupPassword(req.body);
      if (!passwordCheck.ok) {
        res.status(passwordCheck.status).json(passwordCheck.payload);
        return;
      }

      if (findAccountByEmail(profile.email)) {
        res.status(409).json({
          error: 'account_already_exists',
          message: 'An account with this email already exists. Please sign in instead.'
        });
        return;
      }

      accountDraft = {
        passwordRecord: createPasswordRecord(passwordCheck.password)
      };
    }

    const challenge = createOtpChallenge();
    const created = createOtpSession({
      purpose: validation.purpose,
      role: validation.role,
      profile,
      challenge,
      accountDraft
    });

    if (!created.ok) {
      if (
        validation.purpose === 'signup' &&
        created.error === 'otp_cooldown_active' &&
        created.session &&
        accountDraft
      ) {
        created.session.accountDraft = accountDraft;
      }

      res.status(429).json({
        error: created.error,
        message: 'OTP resend is on cooldown. Please wait before requesting another code.',
        retryAfterMs: created.retryAfterMs,
        ...getOtpSessionSummary(created.session)
      });
      return;
    }

    const transactionId = randomUUID();
    const deliveryId = randomUUID();
    const sessionSummary = getOtpSessionSummary(created.session);

    try {
      const dispatchResult = await dispatchOtp({
        sessionId: created.session.id,
        transactionId,
        deliveryId,
        idempotencyKey: `otp:${created.session.id}:${challenge.createdAt}`,
        email: profile.email,
        phone: profile.phone,
        name: profile.name,
        otp: challenge.otp,
        purpose: validation.purpose,
        role: validation.role,
        expiresInSeconds: 300
      });

      console.info('[auth][otp-dispatch]', {
        sessionId: created.session.id,
        transactionId,
        deliveryId,
        status: 'delivered'
      });

      res.status(201).json(withOtpDebug(sessionSummary, challenge.otp, dispatchResult));
      return;
    } catch (error) {
      if (error.code === 'notification_dispatch_timeout') {
        console.warn('[auth][otp-dispatch]', {
          sessionId: created.session.id,
          transactionId,
          deliveryId,
          status: 'timeout',
          code: error.code,
          statusCode: 504,
          message: error.message,
          notificationServiceUrl: error.notificationServiceUrl
        });

        res.status(504).json(withOtpPreview({
          ...sessionSummary,
          error: 'otp_delivery_timeout',
          deliveryStatus: 'pending',
          message:
            'OTP delivery confirmation timed out. Check the verify screen or wait a few seconds before retrying.',
          notificationServiceUrl:
            error.notificationServiceUrl ||
            process.env.NOTIFICATION_SERVICE_URL ||
            'http://127.0.0.1:4005'
        }, challenge.otp));
        return;
      }

      logOtpDispatchFailure({
        sessionId: created.session.id,
        transactionId,
        deliveryId,
        phase: 'request',
        error
      });
      invalidateOtpSession(created.session.id);
      res.status(error.statusCode || 503).json({
        error: 'otp_delivery_failed',
        message: resolveOtpDeliveryFailureMessage(
          error,
          'Unable to deliver the OTP right now.'
        ),
        deliveryStatus: 'failed'
      });
      return;
    }
  } catch (error) {
    next(error);
  }
});

router.post('/resend-otp', async (req, res, next) => {
  try {
    const sessionId =
      typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';

    if (!sessionId) {
      res.status(400).json({
        error: 'missing_session_id',
        message: 'A verification session id is required to resend the OTP.'
      });
      return;
    }

    const challenge = createOtpChallenge();
    const result = resendOtpSession(sessionId);

    if (!result.ok) {
      const statusCode =
        result.error === 'expired_otp'
          ? 410
          : result.error === 'too_many_attempts'
          ? 429
          : 429;

      res.status(statusCode).json({
        error: result.error,
        message:
          result.error === 'expired_otp'
            ? 'The OTP session has expired. Request a new code.'
            : result.error === 'too_many_attempts'
            ? 'Too many verification attempts. Start the sign-in flow again.'
            : 'OTP resend is on cooldown. Please wait before trying again.',
        retryAfterMs: result.retryAfterMs,
        ...(result.session ? getOtpSessionSummary(result.session) : {})
      });
      return;
    }

    const transactionId = randomUUID();
    const deliveryId = randomUUID();

    try {
      const dispatchResult = await dispatchOtp({
        sessionId: result.session.id,
        transactionId,
        deliveryId,
        idempotencyKey: `otp:${result.session.id}:${challenge.createdAt}`,
        email: result.session.profile.email,
        phone: result.session.profile.phone,
        name: result.session.profile.name,
        otp: challenge.otp,
        purpose: result.session.purpose,
        role: result.session.role,
        expiresInSeconds: 300
      });

      const updatedSession = applyOtpChallenge(result.session.id, challenge);

      console.info('[auth][otp-dispatch]', {
        sessionId: result.session.id,
        transactionId,
        deliveryId,
        status: 'delivered'
      });

      res.json(
        withOtpDebug(
          getOtpSessionSummary(updatedSession || result.session),
          challenge.otp,
          dispatchResult
        )
      );
      return;
    } catch (error) {
      if (error.code === 'notification_dispatch_timeout') {
        const updatedSession = applyOtpChallenge(result.session.id, challenge);

        console.warn('[auth][otp-dispatch]', {
          sessionId: result.session.id,
          transactionId,
          deliveryId,
          status: 'timeout',
          code: error.code,
          statusCode: 504,
          message: error.message,
          notificationServiceUrl: error.notificationServiceUrl
        });

        res.status(504).json(withOtpPreview({
          ...getOtpSessionSummary(updatedSession || result.session),
          error: 'otp_delivery_timeout',
          deliveryStatus: 'pending',
          message:
            'OTP resend confirmation timed out. Check for the code or wait a few seconds before retrying.',
          notificationServiceUrl:
            error.notificationServiceUrl ||
            process.env.NOTIFICATION_SERVICE_URL ||
            'http://127.0.0.1:4005'
        }, challenge.otp));
        return;
      }

      logOtpDispatchFailure({
        sessionId: result.session.id,
        transactionId,
        deliveryId,
        phase: 'resend',
        error
      });
      res.status(error.statusCode || 503).json({
        error: 'otp_delivery_failed',
        message: resolveOtpDeliveryFailureMessage(
          error,
          'Unable to resend the OTP right now.'
        ),
        deliveryStatus: 'failed',
        ...getOtpSessionSummary(result.session)
      });
      return;
    }
  } catch (error) {
    next(error);
  }
});

router.post('/verify-otp', async (req, res, next) => {
  try {
    const sessionId =
      typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    const otpInput = req.body?.otp;

    if (!sessionId) {
      res.status(400).json({
        error: 'missing_session_id',
        message: 'A verification session id is required.'
      });
      return;
    }

    if (!isOtpFormatValid(otpInput)) {
      res.status(400).json({
        error: 'invalid_otp_format',
        message: 'OTP must be a 6-digit numeric string.'
      });
      return;
    }

    const result = verifyOtpSession(sessionId, otpInput);
    if (!result.ok) {
      const statusCode =
        result.error === 'expired_otp'
          ? 410
          : result.error === 'too_many_attempts'
          ? 429
          : 401;

      res.status(statusCode).json({
        error: result.error,
        message:
          result.error === 'expired_otp'
            ? 'The OTP has expired. Request a new code.'
            : result.error === 'too_many_attempts'
            ? 'Too many attempts. Request a new OTP to continue.'
            : 'The OTP you entered is invalid.',
        remainingAttempts: result.remainingAttempts
      });
      return;
    }

    let user;

    if (result.session.purpose === 'signup') {
      const passwordRecord = result.session.accountDraft?.passwordRecord;

      if (!passwordRecord?.passwordHash || !passwordRecord?.salt) {
        res.status(500).json({
          error: 'account_registration_failed',
          message: 'Account setup could not be completed. Please sign up again.'
        });
        return;
      }

      const registration = registerAccount({
        role: result.session.role,
        profile: result.session.profile,
        passwordRecord
      });

      if (!registration.ok) {
        res.status(registration.error === 'account_already_exists' ? 409 : 400).json({
          error: registration.error,
          message: registration.message
        });
        return;
      }

      user = registration.user;
    } else {
      user = buildUserProfile(result.session);
    }

    const tokens = issueTokenPair(user);

    storeRefreshSession({
      tokenId: tokens.refreshTokenId,
      userId: user.id,
      role: user.role,
      expiresAt: tokens.refreshTokenExpiresAt
    });

    res.json({
      status: 'authenticated',
      role: user.role,
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      accessTokenExpiresAt: tokens.accessTokenExpiresAt,
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt
    });
  } catch (error) {
    next(error);
  }
});

router.post('/refresh-token', (req, res) => {
  const refreshToken =
    typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';

  if (!refreshToken) {
    res.status(400).json({
      error: 'missing_refresh_token',
      message: 'Refresh token is required.'
    });
    return;
  }

  try {
    const payload = verifyJwt(refreshToken);
    if (payload.type !== 'refresh' || typeof payload.jti !== 'string') {
      throw new Error('token_invalid_type');
    }

    const refreshSession = rotateRefreshSession(payload.jti);
    if (!refreshSession) {
      res.status(401).json({
        error: 'refresh_token_invalid',
        message: 'Refresh token is invalid or has already been used.'
      });
      return;
    }

    const user = {
      id: payload.sub,
      role: payload.role,
      name: typeof payload.name === 'string' ? payload.name : 'SpotHai User',
      email: typeof payload.email === 'string' ? payload.email : '',
      phone: typeof payload.phone === 'string' ? payload.phone : '',
      vehicleNumber: ''
    };
    const tokens = issueTokenPair(user);

    storeRefreshSession({
      tokenId: tokens.refreshTokenId,
      userId: user.id,
      role: user.role,
      expiresAt: tokens.refreshTokenExpiresAt
    });

    res.json({
      status: 'authenticated',
      role: user.role,
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      accessTokenExpiresAt: tokens.accessTokenExpiresAt,
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt
    });
  } catch (_error) {
    res.status(401).json({
      error: 'refresh_token_invalid',
      message: 'Refresh token is invalid or expired.'
    });
  }
});

export default router;
