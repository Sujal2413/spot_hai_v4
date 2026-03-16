import React from 'react';
import { AppView } from '../lib/types';

interface NotFoundPageProps {
  navigate: (view: AppView) => void;
}

export function NotFoundPage({ navigate }: NotFoundPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0114] px-4 text-white">
      <div className="mb-4 text-6xl font-bold text-[#C9FF3F]">404</div>
      <h1 className="mb-2 text-2xl font-semibold">Page not found</h1>
      <p className="mb-8 max-w-md text-center text-white/50">
        This page doesn&apos;t exist yet or is still being built.
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => navigate('landing')}
          className="rounded-xl bg-[#C9FF3F] px-6 py-3 font-semibold text-[#0B0114]"
        >
          Go Home
        </button>
        <button
          onClick={() => navigate('user-search')}
          className="rounded-xl border border-white/20 px-6 py-3"
        >
          Find Parking
        </button>
      </div>
    </div>
  );
}
