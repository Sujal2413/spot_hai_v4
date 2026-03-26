import { type ReactNode } from 'react';

interface CardProps {
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function Card({
  children,
  className = '',
  onClick,
  hover = false
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-[#1A0232]/80 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden
        ${hover ? 'transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#FFC92C]/5 hover:border-white/20 cursor-pointer' : ''}
        ${onClick && !hover ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
