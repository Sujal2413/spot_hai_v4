import React, { useState } from 'react';
interface InputProps extends
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  error?: string;
  icon?: ReactNode;
  onChange?: (value: string) => void;
}
export function Input({
  label,
  error,
  icon,
  className = '',
  value,
  onChange,
  type = 'text',
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value !== undefined && value !== '';
  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative">
        {icon &&
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
            {icon}
          </div>
        }
        <input
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            w-full bg-white/5 border rounded-lg px-4 pt-6 pb-2 text-white placeholder-[#94A3B8]/50
            focus:outline-none focus:ring-2 focus:ring-[#FFC92C] focus:border-transparent
            transition-all duration-200
            ${icon ? 'pl-10' : ''}
            ${error ? 'border-[#FF4D6A] focus:ring-[#FF4D6A]' : 'border-white/10'}
          `}
          {...props} />

        <label
          className={`
            absolute left-4 transition-all duration-200 pointer-events-none
            ${icon ? 'ml-6' : ''}
            ${isFocused || hasValue ? 'text-xs top-2' : 'text-base top-1/2 -translate-y-1/2'}
            ${isFocused ? 'text-[#FFC92C]' : 'text-[#94A3B8]'}
            ${error ? '!text-[#FF4D6A]' : ''}
          `}>

          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-sm text-[#FF4D6A]">{error}</p>}
    </div>);

}