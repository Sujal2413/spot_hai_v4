import React from 'react';
import { ArrowLeftIcon } from 'lucide-react';
import { AppView } from '../lib/types';
interface BackNavigationProps {
  navigate: (view: AppView) => void;
  userRole?: 'user' | 'operator' | 'admin' | null;
  fallbackView?: AppView;
  label?: string;
}
export function BackNavigation({
  navigate,
  userRole,
  fallbackView,
  label = 'Back'
}: BackNavigationProps) {
  const handleBack = () => {
    // Smart Back Navigation Logic
    // In a real app, we would check window.history.length > 1 and call router.back()
    // For this state-based prototype, we use the fallback logic based on role
    if (fallbackView) {
      navigate(fallbackView);
      return;
    }
    if (userRole === 'admin') {
      navigate('admin-dashboard');
    } else if (userRole === 'operator') {
      navigate('operator-dashboard');
    } else {
      navigate('user-search'); // Default for users
    }
  };
  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center text-sm font-medium text-[#94A3B8] hover:text-white transition-colors group">

      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mr-2 group-hover:bg-white/10 transition-colors">
        <ArrowLeftIcon className="w-4 h-4" />
      </div>
      {label}
    </button>);

}