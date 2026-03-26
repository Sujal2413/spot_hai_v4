import { type ButtonHTMLAttributes, type ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B0114] disabled:cursor-not-allowed disabled:opacity-50';
  const variants = {
    primary: 'bg-[#FFC92C] text-[#0B0114] hover:bg-[#FFD54F] focus:ring-[#FFC92C]',
    accent: 'bg-[#C9FF3F] text-[#0B0114] hover:bg-[#D4FF5C] focus:ring-[#C9FF3F]',
    outline:
      'border-2 border-[#FFC92C] text-[#FFC92C] hover:bg-[#FFC92C]/10 focus:ring-[#FFC92C]',
    ghost: 'text-[#94A3B8] hover:bg-white/5 hover:text-white focus:ring-white/20'
  };
  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3'
  };
  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
}
