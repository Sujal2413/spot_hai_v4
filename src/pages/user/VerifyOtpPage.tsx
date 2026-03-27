import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ArrowLeftIcon, ClockIcon, MailIcon, SmartphoneIcon } from 'lucide-react';
import {
  type AuthenticatedResponse,
  type OtpChallengeResponse,
  type PendingVerificationAuthState
} from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { AppView } from '../../lib/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { OtpInput } from '../../components/ui/OtpInput';

interface VerifyOtpPageProps {
  navigate: (view: AppView) => void;
  pendingSession: PendingVerificationAuthState;
  onVerified: (response: AuthenticatedResponse) => void;
  onSessionUpdated: (challenge: OtpChallengeResponse) => void;
  onExitVerification: () => void;
}

function formatSeconds(seconds: number) {
  return `${seconds}s`;
}

function resolveErrorMessage(errorCode: string) {
  switch (errorCode) {
    case 'invalid_otp':
      return 'Invalid OTP. Check the code and try again.';
    case 'expired_otp':
      return 'Expired OTP. Request a new code.';
    case 'too_many_attempts':
      return 'Too many attempts. Request a new OTP to continue.';
    default:
      return 'Unable to verify the OTP right now.';
  }
}

function isRecoverableOtpDispatchTimeout(
  status: number,
  payload: Partial<OtpChallengeResponse> & {
    error?: string;
    message?: string;
    deliveryStatus?: string;
  }
) {
  return status === 504 && payload.sessionId && payload.deliveryStatus === 'pending';
}

export function VerifyOtpPage({
  navigate,
  pendingSession,
  onVerified,
  onSessionUpdated,
  onExitVerification
}: VerifyOtpPageProps) {
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(0);

  useEffect(() => {
    const tick = () => {
      setCooldownSeconds(
        Math.max(
          Math.ceil(
            (new Date(pendingSession.resendAvailableAt).getTime() - Date.now()) / 1000
          ),
          0
        )
      );
      setExpirySeconds(
        Math.max(
          Math.ceil((new Date(pendingSession.expiresAt).getTime() - Date.now()) / 1000),
          0
        )
      );
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [pendingSession.expiresAt, pendingSession.resendAvailableAt]);

  const destinationSummary = useMemo(() => {
    const targets = [];

    if (pendingSession.maskedTargets.email) {
      targets.push({
        key: 'email',
        icon: <MailIcon className="h-4 w-4 text-[#FFC92C]" />,
        value: pendingSession.maskedTargets.email
      });
    }

    if (pendingSession.maskedTargets.phone) {
      targets.push({
        key: 'phone',
        icon: <SmartphoneIcon className="h-4 w-4 text-[#C9FF3F]" />,
        value: pendingSession.maskedTargets.phone
      });
    }

    return targets;
  }, [pendingSession.maskedTargets.email, pendingSession.maskedTargets.phone]);

  const deliveryDiagnosticMessage = useMemo(() => {
    const diagnostics = pendingSession.deliveryDiagnostics || [];

    if (diagnostics.length === 0) {
      return '';
    }

    const summary = diagnostics
      .map((diagnostic) => `${diagnostic.channel} via ${diagnostic.provider}`)
      .join(', ');

    if (diagnostics.some((diagnostic) => diagnostic.mocked)) {
      return `Development delivery mode is active (${summary}). Real provider credentials are not configured yet, so no actual Gmail/SMS message will arrive.`;
    }

    if (diagnostics.some((diagnostic) => diagnostic.fallbackUsed)) {
      return `OTP delivery used fallback providers (${summary}). Check the backend logs if the message does not arrive.`;
    }

    return '';
  }, [pendingSession.deliveryDiagnostics]);

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsVerifying(true);

    try {
      const response = await apiFetch('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: pendingSession.sessionId,
          otp
        })
      });

      const payload = (await response.json()) as Partial<AuthenticatedResponse> & {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        const nextMessage = resolveErrorMessage(payload.error || '');
        setErrorMessage(nextMessage);
        if (payload.error === 'expired_otp') {
          toast.error(nextMessage);
        }
        return;
      }

      onVerified(payload as AuthenticatedResponse);
      toast.success('OTP verified successfully');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to verify the OTP right now.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldownSeconds > 0) {
      return;
    }

    setErrorMessage('');
    setIsResending(true);

    try {
      const response = await apiFetch('/api/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: pendingSession.sessionId
        })
      });

      const payload = (await response.json()) as Partial<OtpChallengeResponse> & {
        error?: string;
        message?: string;
        deliveryStatus?: string;
      };

      if (isRecoverableOtpDispatchTimeout(response.status, payload)) {
        onSessionUpdated(payload as OtpChallengeResponse);
        setOtp('');
        setErrorMessage(
          payload.message ||
            'OTP resend confirmation timed out. Check your messages and try again shortly.'
        );
        return;
      }

      if (!response.ok) {
        const nextMessage = resolveErrorMessage(payload.error || '');
        setErrorMessage(nextMessage);
        if (payload.sessionId) {
          onSessionUpdated(payload as OtpChallengeResponse);
        }
        return;
      }

      onSessionUpdated(payload as OtpChallengeResponse);
      setOtp('');
      toast.success('A fresh OTP has been sent');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to resend the OTP right now.'
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <button
          onClick={onExitVerification}
          className="mb-6 inline-flex items-center text-sm font-medium text-[#94A3B8] transition-colors hover:text-white"
        >
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Use another email or mobile number
        </button>

        <Card className="border-white/10 bg-[#140122] px-6 py-8 sm:px-8">
          <div className="mb-6">
            <p className="mb-2 text-xs uppercase tracking-[0.24em] text-[#94A3B8]">
              OTP Verification
            </p>
            <h1 className="text-3xl font-bold text-white">Enter the 6-digit code</h1>
            <p className="mt-3 text-sm text-[#94A3B8]">
              Your pending authentication is locked to this verify screen until the OTP
              expires or you cancel it.
            </p>
          </div>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            {destinationSummary.map((target) => (
              <div
                key={target.key}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-white">
                  {target.icon}
                  {target.key === 'email' ? 'Email OTP' : 'Mobile OTP'}
                </div>
                <p className="text-sm text-[#94A3B8]">{target.value}</p>
              </div>
            ))}
          </div>

          {deliveryDiagnosticMessage && (
            <div className="mb-6 rounded-2xl border border-[#FFC92C]/30 bg-[#FFC92C]/10 px-4 py-3 text-sm text-[#FFE7A3]">
              {deliveryDiagnosticMessage}
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0114]/50 px-4 py-3 text-sm text-[#94A3B8]">
            <div className="inline-flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-[#FFC92C]" />
              OTP expires in {formatSeconds(expirySeconds)}
            </div>
            {cooldownSeconds > 0 ? (
              <div className="inline-flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-[#C9FF3F]" />
                Resend OTP in {formatSeconds(cooldownSeconds)}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-[#C9FF3F]" />
                You can request a fresh OTP now
              </div>
            )}
          </div>

          <form className="space-y-6" onSubmit={handleVerify}>
            <OtpInput
              value={otp}
              onChange={(nextValue) => {
                setOtp(nextValue);
                if (errorMessage) {
                  setErrorMessage('');
                }
              }}
              disabled={isVerifying}
            />

            {errorMessage && (
              <div className="rounded-2xl border border-[#FF4D6A]/30 bg-[#FF4D6A]/10 px-4 py-3 text-sm text-[#FFD3DA]">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isVerifying || otp.length !== 6 || expirySeconds === 0}
                className="flex-1"
              >
                {isVerifying ? 'Verifying OTP...' : 'Verify OTP'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isResending || cooldownSeconds > 0 || expirySeconds === 0}
                onClick={handleResend}
                className="flex-1"
              >
                {isResending
                  ? 'Sending...'
                  : cooldownSeconds > 0
                  ? `Resend OTP in ${formatSeconds(cooldownSeconds)}`
                  : 'Resend OTP'}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-sm text-[#94A3B8]">
            Need a fresh start?{' '}
            <button
              onClick={onExitVerification}
              className="font-medium text-[#FFC92C] transition-colors hover:text-[#FFD54F]"
            >
              Exit verification
            </button>
            {' '}or{' '}
            <button
              onClick={() => navigate('user-login')}
              className="font-medium text-[#C9FF3F] transition-colors hover:text-[#D4FF5C]"
            >
              go back to sign in
            </button>
            .
          </div>
        </Card>
      </div>
    </div>
  );
}
