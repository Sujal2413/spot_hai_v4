import React, { useState } from 'react';
import {
  CarIcon,
  MailIcon,
  LockIcon,
  UserIcon,
  PhoneIcon,
  ArrowLeftIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { AppView } from '../../lib/types';
interface SignupPageProps {
  navigate: (view: AppView) => void;
}
export function SignupPage({ navigate }: SignupPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehicleNumber: '',
    password: '',
    confirmPassword: ''
  });
  const handleChange = (field: string) => (value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate signup
    navigate('user-search');
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <div
            className="bg-[#FFC92C] p-3 rounded-xl cursor-pointer hover:bg-[#FFD54F] transition-colors"
            onClick={() => navigate('landing')}>

            <CarIcon className="w-8 h-8 text-[#0B0114]" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-heading font-bold text-white">
          Create Your Account
        </h2>
        <p className="mt-2 text-center text-sm text-[#94A3B8]">
          Join SpotHai to find and reserve parking instantly
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <Card className="py-8 px-4 sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Full Name"
              value={formData.name}
              onChange={handleChange('name')}
              icon={<UserIcon className="w-5 h-5" />}
              required />


            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              icon={<MailIcon className="w-5 h-5" />}
              required />


            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={handleChange('phone')}
                icon={<PhoneIcon className="w-5 h-5" />}
                required />

              <Input
                label="Vehicle Number"
                value={formData.vehicleNumber}
                onChange={handleChange('vehicleNumber')}
                icon={<CarIcon className="w-5 h-5" />}
                placeholder="e.g. MH-01-AB-1234"
                required />

            </div>

            <Input
              label="Password"
              type="password"
              value={formData.password}
              onChange={handleChange('password')}
              icon={<LockIcon className="w-5 h-5" />}
              required />


            <Input
              label="Confirm Password"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              icon={<LockIcon className="w-5 h-5" />}
              required />


            <div className="pt-2">
              <Button type="submit" variant="primary" fullWidth size="lg">
                Create Account
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#94A3B8]">
              Already have an account?{' '}
              <button
                onClick={() => navigate('user-login')}
                className="font-medium text-[#FFC92C] hover:text-[#FFD54F]">

                Sign in instead
              </button>
            </p>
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
      </div>
    </div>);

}