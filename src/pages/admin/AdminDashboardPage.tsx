import React, { useEffect, useState } from 'react';
import { ActivityIcon, Building2Icon, IndianRupeeIcon, ParkingCircleIcon } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_ADMIN_DATA } from '../../lib/seededRouteData';
import { AppView } from '../../lib/types';

interface AdminDashboardPageProps {
  navigate: (view: AppView) => void;
}

type AdminOverviewData = typeof SEEDED_ADMIN_DATA;

export function AdminDashboardPage({ navigate }: AdminDashboardPageProps) {
  const [data, setData] = useState<AdminOverviewData>(SEEDED_ADMIN_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/admin/overview', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((liveData) => {
        setData({
          ...SEEDED_ADMIN_DATA,
          ...(liveData as Partial<AdminOverviewData>)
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
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 rounded-[32px] border border-white/10 bg-[#140122] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Admin</p>
            <h1 className="text-3xl font-bold text-white">Network overview</h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              {fetchFailed
                ? 'Admin API unavailable, using seeded overview data.'
                : 'Live admin overview synced.'}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('admin-services')}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Service Health
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: 'Total Sites',
              value: data.totalSites,
              icon: <Building2Icon className="h-5 w-5 text-[#FFC92C]" />
            },
            {
              title: 'Live Bays',
              value: data.liveBays,
              icon: <ParkingCircleIcon className="h-5 w-5 text-[#C9FF3F]" />
            },
            {
              title: 'Network Occupancy',
              value: `${data.networkOccupancy}%`,
              icon: <ActivityIcon className="h-5 w-5 text-[#60A5FA]" />
            },
            {
              title: 'Gross Booking Value',
              value: `₹${data.grossBookingValue.toLocaleString('en-IN')}`,
              icon: <IndianRupeeIcon className="h-5 w-5 text-[#FFC92C]" />
            }
          ].map((metric) => (
            <Card key={metric.title} className="border-white/10 bg-[#140122] p-5">
              <div className="mb-3 inline-flex rounded-2xl bg-white/5 p-3">{metric.icon}</div>
              <p className="text-sm text-[#94A3B8]">{metric.title}</p>
              <p className="mt-2 text-3xl font-bold text-white">{metric.value}</p>
            </Card>
          ))}
        </div>

        <Card className="border-white/10 bg-[#140122] p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Operators</h2>
              <p className="text-sm text-[#94A3B8]">Seeded fallback always renders.</p>
            </div>
          </div>
          <div className="grid gap-4">
            {(isLoading ? SEEDED_ADMIN_DATA.operators : data.operators).map((operator) => (
              <div
                key={operator.name}
                className="rounded-3xl border border-white/10 bg-white/5 p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">{operator.name}</h3>
                    <p className="mt-1 text-sm text-[#94A3B8]">{operator.lots} managed lots</p>
                  </div>
                  <div className="rounded-full bg-[#C9FF3F]/10 px-4 py-2 text-sm font-semibold text-[#C9FF3F]">
                    {operator.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
