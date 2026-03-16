import React, { useEffect, useState } from 'react';
import { Clock3Icon, HeartIcon, TicketIcon } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_DRIVER_DATA } from '../../lib/seededRouteData';

type DriverDashboardData = typeof SEEDED_DRIVER_DATA;

export function DriverDashboardPage() {
  const [data, setData] = useState<DriverDashboardData>(SEEDED_DRIVER_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/user/dashboard', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((liveData) => {
        setData({
          ...SEEDED_DRIVER_DATA,
          ...(liveData as Partial<DriverDashboardData>)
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
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 rounded-[32px] border border-white/10 bg-[#140122] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Driver</p>
          <h1 className="text-3xl font-bold text-white">Upcoming reservations</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Live feed unavailable, showing seeded reservations.' : 'Live feed synced.'}
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Hours Saved',
              value: data.stats.savedHours,
              icon: <Clock3Icon className="h-5 w-5 text-[#FFC92C]" />
            },
            {
              title: 'Favorite Lots',
              value: data.stats.favoriteLots,
              icon: <HeartIcon className="h-5 w-5 text-[#C9FF3F]" />
            },
            {
              title: 'Active Passes',
              value: data.stats.activePasses,
              icon: <TicketIcon className="h-5 w-5 text-[#60A5FA]" />
            }
          ].map((item) => (
            <Card key={item.title} className="border-white/10 bg-[#140122] p-5">
              <div className="mb-3 rounded-2xl bg-white/5 p-3 inline-flex">{item.icon}</div>
              <p className="text-sm text-[#94A3B8]">{item.title}</p>
              <p className="mt-2 text-3xl font-bold text-white">{item.value}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-4">
          {(isLoading ? SEEDED_DRIVER_DATA.reservations : data.reservations).map((reservation) => (
            <Card key={reservation.id} className="border-white/10 bg-[#140122] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">{reservation.id}</p>
                  <h2 className="mt-2 text-xl font-bold text-white">{reservation.lotName}</h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    {reservation.time} • {reservation.slot}
                  </p>
                </div>
                <div className="rounded-full bg-[#C9FF3F]/10 px-4 py-2 text-sm font-semibold text-[#C9FF3F]">
                  {reservation.status}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
