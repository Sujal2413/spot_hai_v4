import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  CarIcon,
  LayoutDashboardIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { type OtpChallengeResponse, type AuthRole } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { AppView } from '../../lib/types';

interface LoginPageProps {
  navigate: (view: AppView) => void;
  onOtpChallenge: (
    challenge: OtpChallengeResponse,
    destinationView: AppView
  ) => void;
}

type LoginRoleConfig = {
  id: AuthRole;
  label: string;
  icon: JSX.Element;
  destination: AppView;
  color: string;
};

const ROLE_CONFIG: LoginRoleConfig[] = [
  {
    id: 'user',
    label: 'Driver',
    icon: <CarIcon className="h-4 w-4" />,
    destination: 'driver-dashboard',
    color: '#FFC92C'
  },
  {
    id: 'operator',
    label: 'Operator',
    icon: <LayoutDashboardIcon className="h-4 w-4" />,
    destination: 'operator-dashboard',
    color: '#C9FF3F'
  },
  {
    id: 'admin',
    label: 'Admin',
    icon: <ShieldCheckIcon className="h-4 w-4" />,
    destination: 'admin-dashboard',
    color: '#60A5FA'
  }
];

export function LoginPage({ navigate, onOtpChallenge }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<AuthRole>('user');
  const [isLoading, setIsLoading] = useState(false);

  const currentRole = useMemo(
    () => ROLE_CONFIG.find((role) => role.id === selectedRole) || ROLE_CONFIG[0],
    [selectedRole]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (!email.trim() && !phone.trim()) {
      toast.error('Enter an email or mobile number to receive the OTP.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiFetch('/api/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({
          purpose: 'login',
          role: selectedRole,
          email,
          phone
        })
      });
      const payload = (await response.json()) as Partial<OtpChallengeResponse> & {
        error?: string;
        message?: string;
        deliveryStatus?: string;
      };

      if (response.status === 504 && payload.sessionId) {
        onOtpChallenge(payload as OtpChallengeResponse, currentRole.destination);
        toast.error(
          payload.message ||
            'OTP delivery confirmation timed out. Check the verify screen for the code.'
        );
        return;
      }

      if (!response.ok && payload.error !== 'otp_cooldown_active') {
        toast.error(payload.message || 'Unable to send the OTP right now.');
        return;
      }

      if (!payload.sessionId) {
        toast.error('The OTP session was not created correctly.');
        return;
      }

      onOtpChallenge(payload as OtpChallengeResponse, currentRole.destination);
      toast.success(
        response.ok
          ? `OTP sent for ${currentRole.label.toLowerCase()} access`
          : 'OTP already sent recently. Continue on the verify screen.'
      );
    } catch {
      toast.error('Unable to send the OTP right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-[#0B0114] to-[#1A0232] py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="mb-6 flex justify-center">
          <div
            className="cursor-pointer rounded-xl bg-[#FFC92C] p-3 transition-colors hover:bg-[#FFD54F]"
            onClick={() => navigate('landing')}
          >
            <CarIcon className="h-8 w-8 text-[#0B0114]" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-bold text-white font-heading">
          Sign in with OTP
        </h2>
        <p className="mt-2 text-center text-sm text-[#94A3B8]">
          Enter your email, mobile number, or both. You&apos;ll stay on the verify
          route until the OTP is confirmed or expires.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
      >
        <Card className="border-white/10 bg-[#140122] px-4 py-8 sm:px-10">
          <div className="mb-8">
            <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
              Access role
            </p>
            <div className="flex space-x-1 rounded-xl border border-white/5 bg-[#0B0114]/50 p-1">
              {ROLE_CONFIG.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`flex flex-1 items-center justify-center space-x-2 rounded-lg py-2.5 text-sm font-medium transition-all duration-300 ${
                    selectedRole === role.id
                      ? 'text-[#0B0114] shadow-lg'
                      : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'
                  }`}
                  style={
                    selectedRole === role.id
                      ? {
                          backgroundColor: role.color
                        }
                      : undefined
                  }
                >
                  <span>{role.icon}</span>
                  <span>{role.label}</span>
                </button>
              ))}
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={setEmail}
              icon={<MailIcon className="h-5 w-5" />}
              placeholder="name@example.com"
            />

            <Input
              label="Mobile Number"
              type="tel"
              value={phone}
              onChange={setPhone}
              icon={<PhoneIcon className="h-5 w-5" />}
              placeholder="+91 98765 43210"
            />

            <Button type="submit" variant="primary" fullWidth size="lg" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center">
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-[#0B0114] border-t-transparent" />
                  Sending OTP...
                </span>
              ) : (
                `Send OTP for ${currentRole.label}`
              )}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-[#1A0232] px-2 text-[#94A3B8]">Need a new account?</span>
              </div>
            </div>
            <div className="mt-6">
              <Button variant="outline" fullWidth onClick={() => navigate('user-signup')}>
                Create an Account
              </Button>
            </div>
          </div>
        </Card>

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center text-sm font-medium text-[#94A3B8] transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="mr-1 h-4 w-4" />
            Back to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}
