import { useEffect, useRef } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

const OTP_LENGTH = 6;

export function OtpInput({
  value,
  onChange,
  disabled = false,
  autoFocus = true
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(OTP_LENGTH, ' ').slice(0, OTP_LENGTH).split('');

  useEffect(() => {
    if (!autoFocus || disabled || value !== '') {
      return;
    }

    inputsRef.current[0]?.focus();
  }, [autoFocus, disabled, value]);

  const applyDigits = (nextDigits: string) => {
    onChange(nextDigits.replace(/\D/g, '').slice(0, OTP_LENGTH));
  };

  const handleChange = (index: number, rawValue: string) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    if (!digit) {
      const next = value.split('');
      next[index] = '';
      applyDigits(next.join(''));
      return;
    }

    const next = value.padEnd(OTP_LENGTH, ' ').slice(0, OTP_LENGTH).split('');
    next[index] = digit;
    applyDigits(next.join(''));
    inputsRef.current[Math.min(index + 1, OTP_LENGTH - 1)]?.focus();
  };

  const handleKeyDown = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index].trim() && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (pastedValue: string) => {
    const normalized = pastedValue.replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!normalized) {
      return;
    }

    applyDigits(normalized);
    inputsRef.current[Math.min(normalized.length, OTP_LENGTH) - 1]?.focus();
  };

  return (
    <div
      className="flex items-center justify-between gap-2 sm:gap-3"
      onPaste={(event) => {
        event.preventDefault();
        handlePaste(event.clipboardData.getData('text'));
      }}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          maxLength={1}
          value={digit.trim()}
          disabled={disabled}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event.key)}
          onFocus={(event) => event.currentTarget.select()}
          className="h-14 w-12 rounded-2xl border border-white/10 bg-white/5 text-center text-2xl font-bold text-white outline-none transition-colors focus:border-[#FFC92C] focus:ring-2 focus:ring-[#FFC92C] sm:h-16 sm:w-14"
        />
      ))}
    </div>
  );
}
