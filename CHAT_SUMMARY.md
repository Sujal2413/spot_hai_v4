# Chat Summary

Date: 2026-03-27

## OTP Email Sending

- OTP delivery is handled through `notification-service`.
- We changed the email provider from SendGrid to `nodemailer` with Gmail SMTP.
- The Gmail SMTP setup lives in [notification-service/src/lib/providers.js](./notification-service/src/lib/providers.js).
- `nodemailer` was added in [notification-service/package.json](./notification-service/package.json).
- Important env vars:
  - `EMAIL_PROVIDER=gmail`
  - `GMAIL_SMTP_USER=<gmail address>`
  - `GMAIL_SMTP_PASS=<gmail app password>`
  - `GMAIL_FROM_EMAIL=<gmail address>`
  - `GMAIL_FROM_NAME=Spot hai Support`
  - Optional:
    - `GMAIL_SMTP_HOST=smtp.gmail.com`
    - `GMAIL_SMTP_PORT=465`
    - `GMAIL_SMTP_SECURE=true`
- We used a Gmail App Password, not the normal Gmail password.
- If old `sendgrid` env config is still present, startup now fails with a clear error.

## Auth Flow Changes

- Sign-up still uses OTP verification.
- Sign-in was changed from `email/phone + OTP` to `email + password`.
- The sign-in UI was updated in [src/pages/user/LoginPage.tsx](./src/pages/user/LoginPage.tsx).
- Password login now uses a backend route at [user-service/src/routes/auth.routes.js](./user-service/src/routes/auth.routes.js).
- Email and password validation were added on both frontend and backend.

## Account Handling

- A lightweight in-memory account store was added in [user-service/src/lib/accountStore.js](./user-service/src/lib/accountStore.js).
- During sign-up, the password is validated first, then kept in the OTP session draft until OTP verification succeeds.
- After OTP verification, the account is created and the user is authenticated.
- The OTP session was extended to carry `accountDraft` in [user-service/src/lib/otpStore.js](./user-service/src/lib/otpStore.js).

## What Stayed The Same

- OTP generation logic stayed in place.
- OTP verification flow stayed in place for sign-up.
- Notification flow still goes through `user-service -> notification-service`.
- Gmail SMTP replaced SendGrid only for email delivery.

## Verification Done

- `notification-service` provider module loaded successfully after the Gmail SMTP change.
- Gmail SMTP config validation passed.
- Frontend build passed after the sign-in changes.
- Backend auth route module loaded successfully.

## Notes

- The Gmail app password that was pasted in chat should be treated as exposed.
- It should be revoked in Google and replaced with a new app password.
