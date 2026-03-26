import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends
  Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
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
  placeholder,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const placeholderText = placeholder?.trim() || label;

  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#94A3B8]">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          placeholder={placeholderText}
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          aria-invalid={Boolean(error)}
          className={`
            peer h-14 w-full rounded-xl border bg-[#0B0114]/45 px-4 pb-3 pt-9 text-base text-white transition-all duration-200
            placeholder:text-transparent focus:outline-none focus:ring-2
            focus:placeholder:text-[#94A3B8]/55
            ${icon ? 'pl-12' : ''}
            ${
              error
                ? 'border-[#FF4D6A]/70 focus:border-[#FF4D6A] focus:ring-[#FF4D6A]/20'
                : 'border-white/10 focus:border-nova-amber focus:ring-nova-amber/20'
            }
          `}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={`
            pointer-events-none absolute z-20 origin-left rounded-md bg-[#140122] px-2 text-sm
            transition-all duration-200
            ${icon ? 'left-12' : 'left-4'}
            top-3 -translate-y-1/2 scale-75
            peer-placeholder-shown:top-1/2 peer-placeholder-shown:bg-transparent peer-placeholder-shown:px-0 peer-placeholder-shown:scale-100
            peer-focus:top-3 peer-focus:bg-[#140122] peer-focus:px-2 peer-focus:scale-75
            ${error ? 'text-[#FF4D6A]' : 'text-[#94A3B8] peer-focus:text-nova-amber'}
          `}
        >
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-sm text-[#FF4D6A]">{error}</p>}
    </div>
  );
}
