import React, { useEffect, useState } from 'react';
import {
  AlertTriangleIcon,
  IndianRupeeIcon,
  LayoutGridIcon,
  TrendingUpIcon
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_OPERATOR_DATA } from '../../lib/seededRouteData';
import { AppView } from '../../lib/types';

interface OperatorHomeDashboardPageProps {
  navigate: (view: AppView) => void;
}

type OperatorDashboardData = typeof SEEDED_OPERATOR_DATA;

function normalizeOperatorDashboard(payload: unknown) {
  if (!payload || typeof payload !== 'object') {
    return SEEDED_OPERATOR_DATA;
  }

  return {
    ...SEEDED_OPERATOR_DATA,
    ...(payload as Partial<OperatorDashboardData>)
  };
}

export function OperatorHomeDashboardPage({
  navigate
}: OperatorHomeDashboardPageProps) {
  const [data, setData] = useState<OperatorDashboardData>(SEEDED_OPERATOR_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/operator/dashboard', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((payload) => {
        setData(normalizeOperatorDashboard(payload));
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
            <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">
              Operator
            </p>
            <h1 className="text-3xl font-bold text-white">Occupancy dashboard</h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              {fetchFailed ? 'Dashboard API unavailable, using seeded data.' : 'Live dashboard synced.'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate('landing')}>
              Exit
            </Button>
            <Button variant="outline" onClick={() => navigate('operator-register')}>
              Register Another Lot
            </Button>
          </div>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'This Month',
              value: `₹${data.revenue.thisMonth.toLocaleString('en-IN')}`,
              meta: `+${data.revenue.growth}% vs last month`,
              icon: <IndianRupeeIcon className="h-5 w-5 text-[#FFC92C]" />
            },
            {
              title: 'Current Occupancy',
              value: `${data.occupancy.current}%`,
              meta: `Peak ${data.occupancy.peak}%`,
              icon: <LayoutGridIcon className="h-5 w-5 text-[#C9FF3F]" />
            },
            {
              title: 'Live Alerts',
              value: `${data.alerts.length}`,
              meta: '2 overstay warnings, 1 payment failure',
              icon: <TrendingUpIcon className="h-5 w-5 text-[#60A5FA]" />
            }
          ].map((card) => (
            <Card
              key={card.title}
              className="border-white/10 bg-[#140122] p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="rounded-2xl bg-white/5 p-3">{card.icon}</div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                  Live
                </p>
              </div>
              <p className="text-sm text-[#94A3B8]">{card.title}</p>
              <p className="mt-2 text-3xl font-bold text-white">{card.value}</p>
              <p className="mt-2 text-sm text-[#94A3B8]">{card.meta}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="border-white/10 bg-[#140122] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Live occupancy grid</h2>
                <p className="text-sm text-[#94A3B8]">
                  green = free, red = occupied, amber = soft locked, grey = maintenance
                </p>
              </div>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-5 gap-3 md:grid-cols-8">
                {Array.from({ length: 24 }, (_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-2xl bg-white/10"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5 lg:grid-cols-8">
                {data.slots.map((slot) => {
                  const color =
                    slot.status === 'free'
                      ? 'bg-[#C9FF3F] text-[#0B0114]'
                      : slot.status === 'occupied'
                      ? 'bg-[#FF4D6A] text-white'
                      : slot.status === 'soft_locked'
                      ? 'bg-[#FFC92C] text-[#0B0114]'
                      : 'bg-[#475569] text-white';

                  return (
                    <div
                      key={slot.id}
                      className={`rounded-2xl p-4 text-center font-semibold ${color}`}
                    >
                      <div className="text-sm">{slot.label}</div>
                      <div className="mt-1 text-xs uppercase">{slot.status.replace('_', ' ')}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="border-white/10 bg-[#140122] p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-[#FFC92C]/10 p-3">
                <AlertTriangleIcon className="h-5 w-5 text-[#FFC92C]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Alerts</h2>
                <p className="text-sm text-[#94A3B8]">Seeded fallback when API is down</p>
              </div>
            </div>
            <div className="space-y-3">
              {data.alerts.map((alert) => (
                <div
                  key={alert.message}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                    {alert.severity}
                  </p>
                  <p className="text-sm text-white">{alert.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
