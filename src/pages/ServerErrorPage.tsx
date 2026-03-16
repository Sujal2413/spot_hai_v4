import React from 'react';
import { AppView } from '../lib/types';

interface ServerErrorPageProps {
  navigate: (view: AppView) => void;
}

export function ServerErrorPage({ navigate }: ServerErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0114] px-4 text-white">
      <div className="mb-4 text-6xl font-bold text-amber-400">500</div>
      <h1 className="mb-2 text-2xl font-semibold">Something went wrong</h1>
      <p className="mb-8 max-w-md text-center text-white/50">
        Our team has been notified. Your booking and passes are safe.
      </p>
      <button
        onClick={() => navigate('landing')}
        className="rounded-xl bg-[#C9FF3F] px-6 py-3 font-semibold text-[#0B0114]"
      >
        Return Home
      </button>
    </div>
  );
}
