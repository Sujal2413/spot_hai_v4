import React from 'react';

interface SkeletonCardProps {
  className?: string;
}

export function SkeletonCard({ className = '' }: SkeletonCardProps) {
  return (
    <div
      className={`animate-pulse rounded-3xl border border-white/10 bg-white/[0.04] p-5 ${className}`}
    >
      <div className="mb-4 h-36 rounded-2xl bg-white/10" />
      <div className="mb-3 h-5 w-2/3 rounded-full bg-white/10" />
      <div className="mb-5 h-4 w-1/2 rounded-full bg-white/5" />
      <div className="flex gap-3">
        <div className="h-10 w-24 rounded-full bg-white/10" />
        <div className="h-10 flex-1 rounded-full bg-white/5" />
      </div>
    </div>
  );
}
