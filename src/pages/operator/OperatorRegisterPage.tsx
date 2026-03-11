import React, { useState } from 'react';
import {
  ArrowLeftIcon,
  BuildingIcon,
  CheckCircleIcon,
  FileTextIcon,
  UploadCloudIcon,
  UserIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { AppView } from '../../lib/types';
interface OperatorRegisterPageProps {
  navigate: (view: AppView) => void;
}
export function OperatorRegisterPage({ navigate }: OperatorRegisterPageProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);
  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        navigate('operator-setup');
      }, 2000);
    }, 1500);
  };
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] flex flex-col items-center justify-center p-4">
        <div className="w-20 h-20 bg-[#C9FF3F] rounded-full flex items-center justify-center mb-6 animate-bounce">
          <CheckCircleIcon className="w-10 h-10 text-[#0B0114]" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2 font-heading">
          Registration Successful!
        </h2>
        <p className="text-[#94A3B8] text-center max-w-md mb-8">
          Welcome to SpotHai. Let's set up your first parking location.
        </p>
        <div className="w-8 h-8 border-4 border-[#FFC92C] border-t-transparent rounded-full animate-spin"></div>
      </div>);

  }
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col">
      <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <button
              onClick={() => navigate('landing')}
              className="p-2 -ml-2 text-[#94A3B8] hover:text-white rounded-full hover:bg-white/5 transition-colors">

              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-white ml-2 font-heading">
              Partner Registration
            </h1>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-white/10 -z-10"></div>
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#FFC92C] -z-10 transition-all duration-500"
              style={{
                width: `${(step - 1) / 2 * 100}%`
              }}>
            </div>

            {[1, 2, 3].map((i) =>
            <div
              key={i}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 border-[#0B0114] transition-colors duration-300 ${step >= i ? 'bg-[#FFC92C] text-[#0B0114]' : 'bg-white/10 text-[#94A3B8]'}`}>

                {step > i ? <CheckCircleIcon className="w-5 h-5" /> : i}
              </div>
            )}
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium text-[#94A3B8] px-1">
            <span>Personal Info</span>
            <span>Documents</span>
            <span>Review</span>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          {step === 1 &&
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1 font-heading">
                  Personal Information
                </h2>
                <p className="text-[#94A3B8] text-sm">
                  Tell us about yourself and your business.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                label="Full Name"
                icon={<UserIcon className="w-5 h-5" />}
                placeholder="John Doe" />

                <Input
                label="Email Address"
                type="email"
                placeholder="john@example.com" />

                <Input
                label="Phone Number"
                type="tel"
                placeholder="+91 98765 43210" />

                <Input
                label="Company/Business Name"
                icon={<BuildingIcon className="w-5 h-5" />}
                placeholder="SpotHai Parking Ltd." />

              </div>

              <div className="pt-4 flex justify-end">
                <Button variant="primary" onClick={handleNext}>
                  Continue to Documents
                </Button>
              </div>
            </div>
          }

          {step === 2 &&
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1 font-heading">
                  Upload Documents
                </h2>
                <p className="text-[#94A3B8] text-sm">
                  We need these to verify your business identity.
                </p>
              </div>

              <div className="space-y-4">
                {[
              'Business License / GST Certificate',
              'Land Ownership / Lease Deed',
              'Identity Proof (Aadhaar/PAN)'].
              map((doc, i) =>
              <div
                key={i}
                className="border-2 border-dashed border-white/10 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-white/5 hover:border-[#FFC92C]/50 transition-colors cursor-pointer group">

                    <div className="w-12 h-12 bg-[#FFC92C]/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-[#FFC92C] transition-colors">
                      <UploadCloudIcon className="w-6 h-6 text-[#FFC92C] group-hover:text-[#0B0114] transition-colors" />
                    </div>
                    <h4 className="text-sm font-medium text-white mb-1">
                      Upload {doc}
                    </h4>
                    <p className="text-xs text-[#94A3B8]">
                      PDF, JPG or PNG (Max. 5MB)
                    </p>
                  </div>
              )}
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="ghost" onClick={handleBack}>
                  Back
                </Button>
                <Button variant="primary" onClick={handleNext}>
                  Review Application
                </Button>
              </div>
            </div>
          }

          {step === 3 &&
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1 font-heading">
                  Review & Submit
                </h2>
                <p className="text-[#94A3B8] text-sm">
                  Please review your information before submitting.
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-6 space-y-4 border border-white/10">
                <div>
                  <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                    Business Details
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-[#94A3B8]">Name</p>
                      <p className="font-medium text-white">John Doe</p>
                    </div>
                    <div>
                      <p className="text-[#94A3B8]">Company</p>
                      <p className="font-medium text-white">
                        SpotHai Parking Ltd.
                      </p>
                    </div>
                    <div>
                      <p className="text-[#94A3B8]">Email</p>
                      <p className="font-medium text-white">john@example.com</p>
                    </div>
                    <div>
                      <p className="text-[#94A3B8]">Phone</p>
                      <p className="font-medium text-white">+91 98765 43210</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                    Documents Attached
                  </h4>
                  <ul className="space-y-2">
                    {[
                  'Business_License.pdf',
                  'Lease_Agreement.pdf',
                  'PAN_Card.jpg'].
                  map((doc, i) =>
                  <li
                    key={i}
                    className="flex items-center text-sm text-white">

                        <FileTextIcon className="w-4 h-4 mr-2 text-[#FFC92C]" />
                        {doc}
                      </li>
                  )}
                  </ul>
                </div>
              </div>

              <div className="flex items-start mt-4">
                <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[#FFC92C] rounded border-white/10 bg-transparent" />

                <p className="ml-2 text-sm text-[#94A3B8]">
                  I agree to the{' '}
                  <a href="#" className="text-[#FFC92C] hover:underline">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#" className="text-[#FFC92C] hover:underline">
                    Privacy Policy
                  </a>
                  . I certify that the information provided is accurate.
                </p>
              </div>

              <div className="pt-4 flex justify-between">
                <Button
                variant="ghost"
                onClick={handleBack}
                disabled={isSubmitting}>

                  Back
                </Button>
                <Button
                variant="primary"
                onClick={handleSubmit}
                disabled={isSubmitting}>

                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </div>
          }
        </Card>
      </div>
    </div>);

}