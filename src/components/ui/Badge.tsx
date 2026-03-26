import { type ReactNode } from 'react';

interface BadgeProps {
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'accent';
  children?: ReactNode;
  className?: string;
}

export function Badge({
  variant = 'neutral',
  children,
  className = ''
}: BadgeProps) {
  const variants = {
    success: 'bg-[#C9FF3F]/20 text-[#C9FF3F]',
    warning: 'bg-[#FFC92C]/20 text-[#FFC92C]',
    error: 'bg-[#FF4D6A]/20 text-[#FF4D6A]',
    info: 'bg-[#60A5FA]/20 text-[#60A5FA]',
    neutral: 'bg-white/10 text-[#94A3B8]',
    accent: 'bg-[#FFC92C]/20 text-[#FFC92C]'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
