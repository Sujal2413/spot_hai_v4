import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CarIcon,
  MailIcon,
  LockIcon,
  ArrowLeftIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { AppView } from '../../lib/types';
interface LoginPageProps {
  navigate: (view: AppView) => void;
}
type LoginRole = 'user' | 'operator' | 'admin';
const roleConfig: {
  id: LoginRole;
  label: string;
  icon: React.ReactNode;
  destination: AppView;
  color: string;
}[] = [
{
  id: 'user',
  label: 'Driver',
  icon: <CarIcon className="w-4 h-4" />,
  destination: 'driver-dashboard',
  color: '#FFC92C'
},
{
  id: 'operator',
  label: 'Operator',
  icon: <LayoutDashboardIcon className="w-4 h-4" />,
  destination: 'operator-dashboard',
  color: '#C9FF3F'
},
{
  id: 'admin',
  label: 'Admin',
  icon: <ShieldCheckIcon className="w-4 h-4" />,
  destination: 'admin-dashboard',
  color: '#60A5FA'
}];

export function LoginPage({ navigate }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<LoginRole>('user');
  const [isLoading, setIsLoading] = useState(false);
  const currentRole = roleConfig.find((r) => r.id === selectedRole)!;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate authentication delay
    setTimeout(() => {
      setIsLoading(false);
      toast.success(`Signed in as ${currentRole.label}`, {
        description: `Redirecting to ${currentRole.label.toLowerCase()} dashboard...`
      });
      navigate(currentRole.destination);
    }, 800);
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5
        }}
        className="sm:mx-auto sm:w-full sm:max-w-md">

        <div className="flex justify-center mb-6">
          <div
            className="bg-[#FFC92C] p-3 rounded-xl cursor-pointer hover:bg-[#FFD54F] transition-colors"
            onClick={() => navigate('landing')}>

            <CarIcon className="w-8 h-8 text-[#0B0114]" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-bold text-white font-heading">
          Welcome Back
        </h2>
        <p className="mt-2 text-center text-sm text-[#94A3B8]">
          Sign in to manage your parking reservations
        </p>
      </motion.div>

      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5,
          delay: 0.1
        }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">

        <Card className="py-8 px-4 sm:px-10">
          {/* Role Selector */}
          <div className="mb-8">
            <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3 text-center">
              Sign in as
            </p>
            <div className="bg-[#0B0114]/50 rounded-xl p-1 flex space-x-1 border border-white/5">
              {roleConfig.map((role) =>
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${selectedRole === role.id ? 'text-[#0B0114] shadow-lg' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'}`}
                style={
                selectedRole === role.id ?
                {
                  backgroundColor: role.color
                } :
                {}
                }>

                  <span
                  className={selectedRole === role.id ? 'text-[#0B0114]' : ''}>

                    {role.icon}
                  </span>
                  <span>{role.label}</span>
                </button>
              )}
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={setEmail}
              icon={<MailIcon className="w-5 h-5" />}
              required />


            <Input
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              icon={<LockIcon className="w-5 h-5" />}
              required />


            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 accent-[#FFC92C] bg-white/5 border-white/10 rounded" />

                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-[#94A3B8]">

                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <a
                  href="#"
                  className="font-medium text-[#FFC92C] hover:text-[#FFD54F]">

                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                disabled={isLoading}>

                {isLoading ?
                <span className="flex items-center">
                    <span className="w-5 h-5 border-2 border-[#0B0114] border-t-transparent rounded-full animate-spin mr-2" />
                    Signing in...
                  </span> :

                `Sign In as ${currentRole.label}`
                }
              </Button>
            </div>
          </form>

          {/* Demo hint */}
          <p className="mt-4 text-center text-xs text-[#94A3B8]/50">
            Demo mode — any credentials will work
          </p>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-[#1A0232] text-[#94A3B8]">
                  New to SpotHai?
                </span>
              </div>
            </div>
            <div className="mt-6">
              <Button
                variant="outline"
                fullWidth
                onClick={() => navigate('user-signup')}>

                Create an Account
              </Button>
            </div>
          </div>
        </Card>

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center text-sm font-medium text-[#94A3B8] hover:text-white transition-colors">

            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Home
          </button>
        </div>
      </motion.div>
    </div>);

}
