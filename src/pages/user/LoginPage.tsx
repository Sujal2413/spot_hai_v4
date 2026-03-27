import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  CarIcon,
  LayoutDashboardIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { type AuthRole, type AuthenticatedResponse } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { AppView } from '../../lib/types';

interface LoginPageProps {
  navigate: (view: AppView) => void;
  onAuthenticated: (response: AuthenticatedResponse) => void;
}

type LoginRoleConfig = {
  id: AuthRole;
  label: string;
  icon: JSX.Element;
  destination: AppView;
  color: string;
};

type LoginResponse = Partial<AuthenticatedResponse> & {
  error?: string;
  message?: string;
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePassword(value: string) {
  if (!value) {
    return 'Password is required.';
  }

  if (value.length < 8) {
    return 'Password must be at least 8 characters long.';
  }

  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) {
    return 'Password must include uppercase, lowercase, and a number.';
  }

  return '';
}

export function LoginPage({ navigate, onAuthenticated }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<AuthRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const currentRole = useMemo(
    () => ROLE_CONFIG.find((role) => role.id === selectedRole) || ROLE_CONFIG[0],
    [selectedRole]
  );

  const roleHint = useMemo(() => {
    if (selectedRole === 'operator') {
      return 'Local demo access: operator@spothai.local with password Operator@123';
    }

    if (selectedRole === 'admin') {
      return 'Local demo access: admin@spothai.local with password Admin@123';
    }

    return 'Use the same email and password you created during sign-up.';
  }, [selectedRole]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const nextEmailError = trimmedEmail ? (EMAIL_REGEX.test(trimmedEmail) ? '' : 'Enter a valid email address.') : 'Email address is required.';
    const nextPasswordError = validatePassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          role: selectedRole,
          email: trimmedEmail,
          password
        })
      });
      const payload = (await response.json()) as LoginResponse;

      if (!response.ok) {
        const message = payload.message || 'Unable to sign in right now.';

        if (payload.error === 'invalid_email') {
          setEmailError(message);
        } else if (
          payload.error === 'missing_password' ||
          payload.error === 'password_too_short' ||
          payload.error === 'password_too_weak'
        ) {
          setPasswordError(message);
        } else {
          toast.error(message);
        }

        return;
      }

      if (!payload.accessToken || !payload.refreshToken || !payload.user) {
        toast.error('The sign-in response was incomplete.');
        return;
      }

      onAuthenticated(payload as AuthenticatedResponse);
      toast.success(`Signed in as ${currentRole.label}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to sign in right now.'
      );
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
          Sign in with password
        </h2>
        <p className="mt-2 text-center text-sm text-[#94A3B8]">
          Enter your email and password to continue to your SpotHai dashboard.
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
            <p className="mt-3 text-center text-xs text-[#94A3B8]">{roleHint}</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(value) => {
                setEmail(value);
                if (emailError) {
                  setEmailError('');
                }
              }}
              icon={<MailIcon className="h-5 w-5" />}
              placeholder="name@example.com"
              autoComplete="email"
              error={emailError}
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                if (passwordError) {
                  setPasswordError('');
                }
              }}
              icon={<LockIcon className="h-5 w-5" />}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={passwordError}
              required
            />

            <Button type="submit" variant="primary" fullWidth size="lg" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center">
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-[#0B0114] border-t-transparent" />
                  Signing in...
                </span>
              ) : (
                `Sign in as ${currentRole.label}`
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
