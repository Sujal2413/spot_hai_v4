import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_ADMIN_ANALYTICS } from '../../lib/seededRouteData';

type AdminAnalyticsData = typeof SEEDED_ADMIN_ANALYTICS;

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsData>(SEEDED_ADMIN_ANALYTICS);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/admin/analytics', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((liveData) => {
        setData({
          ...SEEDED_ADMIN_ANALYTICS,
          ...(liveData as Partial<AdminAnalyticsData>)
        });
        setFetchFailed(false);
      })
      .catch(() => {
        setFetchFailed(true);
      })
      .finally(() => {
        window.clearTimeout(timeout);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0114] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-[32px] border border-white/10 bg-[#140122] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Admin</p>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Using seeded analytics snapshot.' : 'Live analytics snapshot synced.'}
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            ['New Users', data.newUsers.toLocaleString('en-IN')],
            ['Repeat Bookings', `${data.repeatBookings}%`],
            ['Completion Rate', `${data.completionRate}%`]
          ].map(([label, value]) => (
            <Card key={label} className="border-white/10 bg-[#140122] p-5">
              <p className="text-sm text-[#94A3B8]">{label}</p>
              <p className="mt-2 text-3xl font-bold text-white">{value}</p>
            </Card>
          ))}
        </div>

        <Card className="border-white/10 bg-[#140122] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[#94A3B8]">Top Cities</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {(isLoading ? SEEDED_ADMIN_ANALYTICS.topCities : data.topCities).map((city) => (
              <span
                key={city}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white"
              >
                {city}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
