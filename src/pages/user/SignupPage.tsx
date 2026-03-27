import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  CarIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  UserIcon
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { type OtpChallengeResponse } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { AppView } from '../../lib/types';

interface SignupPageProps {
  navigate: (view: AppView) => void;
  onOtpChallenge: (
    challenge: OtpChallengeResponse,
    destinationView: AppView
  ) => void;
}

export function SignupPage({ navigate, onOtpChallenge }: SignupPageProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleChange =
    (field: keyof typeof formData) =>
    (value: string) => {
      if ((field === 'email' || field === 'phone') && contactError) {
        setContactError('');
      }

      setFormData((previous) => ({
        ...previous,
        [field]: value
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setContactError('');
    setIsLoading(true);

    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      const response = await apiFetch('/api/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({
          purpose: 'signup',
          role: 'user',
          name: fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password
        })
      });
      const payload = (await response.json()) as Partial<OtpChallengeResponse> & {
        error?: string;
        message?: string;
        deliveryStatus?: string;
      };

      if (response.status === 504 && payload.sessionId) {
        onOtpChallenge(payload as OtpChallengeResponse, 'driver-dashboard');
        toast.error(
          payload.message ||
            'OTP delivery confirmation timed out. Check the verify screen for the code.'
        );
        return;
      }

      if (response.status === 429 && !payload.sessionId) {
        setContactError(
          payload.message || 'Too many OTP requests. Please wait before trying again.'
        );
        return;
      }

      if (!response.ok && payload.error !== 'otp_cooldown_active') {
        toast.error(payload.message || 'Unable to start OTP verification right now.');
        return;
      }

      if (!payload.sessionId) {
        toast.error('The verification session was not created correctly.');
        return;
      }

      onOtpChallenge(payload as OtpChallengeResponse, 'driver-dashboard');
      if (response.ok) {
        toast.success('OTP sent to both your email and mobile number');
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to start OTP verification right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-[#0B0114] to-[#1A0232] py-16 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-3xl">
        <div className="mb-8 flex justify-center">
          <div
            className="cursor-pointer rounded-xl bg-[#FFC92C] p-3 transition-colors hover:bg-[#FFD54F]"
            onClick={() => navigate('landing')}
          >
            <CarIcon className="h-8 w-8 text-[#0B0114]" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-bold text-white font-heading">
          Create Your Account
        </h2>
        <p className="mt-2 text-center text-sm text-[#94A3B8]">
          Sign-up now uses dual OTP delivery. We send the same 6-digit code to both
          your email and mobile number.
        </p>
      </div>

      <div className="mt-12 sm:mx-auto sm:w-full sm:max-w-3xl">
        <Card className="border-white/10 bg-[#140122] p-10 sm:p-12">
          <form className="space-y-10" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Input
                label="First Name"
                value={formData.firstName}
                onChange={handleChange('firstName')}
                autoComplete="given-name"
                icon={<UserIcon className="h-5 w-5" />}
                required
              />

              <Input
                label="Last Name"
                value={formData.lastName}
                onChange={handleChange('lastName')}
                autoComplete="family-name"
                icon={<UserIcon className="h-5 w-5" />}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleChange('email')}
                autoComplete="email"
                icon={<MailIcon className="h-5 w-5" />}
                error={contactError}
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={handleChange('phone')}
                autoComplete="tel"
                icon={<PhoneIcon className="h-5 w-5" />}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-6">
              <Input
                label="Password"
                type="password"
                value={formData.password}
                onChange={handleChange('password')}
                autoComplete="new-password"
                icon={<LockIcon className="h-5 w-5" />}
                required
              />
            </div>

            <div className="text-center">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                disabled={isLoading}
                className="h-14 text-base font-bold"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-[#0B0114] border-t-transparent" />
                    Sending OTP...
                  </span>
                ) : (
                  'Create account & Send OTP'
                )}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#94A3B8]">
              Already have an account?{' '}
              <button
                onClick={() => navigate('user-login')}
                className="font-medium text-[#FFC92C] transition-colors hover:text-[#FFD54F]"
              >
                Sign in instead
              </button>
            </p>
          </div>
        </Card>

        <div className="mt-10 text-center">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center text-sm font-medium text-[#94A3B8] transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="mr-1 h-4 w-4" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
