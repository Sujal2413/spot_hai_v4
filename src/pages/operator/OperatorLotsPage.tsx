import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_OPERATOR_LOTS } from '../../lib/seededRouteData';

type OperatorLotsData = typeof SEEDED_OPERATOR_LOTS;

export function OperatorLotsPage() {
  const [data, setData] = useState<OperatorLotsData>(SEEDED_OPERATOR_LOTS);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/operator/lots', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((liveData) => {
        if (Array.isArray(liveData)) {
          setData(
            liveData.map((item, index) => ({
              ...SEEDED_OPERATOR_LOTS[index % SEEDED_OPERATOR_LOTS.length],
              ...(item as Partial<OperatorLotsData[number]>)
            }))
          );
        }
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
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Operator</p>
          <h1 className="text-3xl font-bold text-white">Lots workspace</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Using seeded lot inventory.' : 'Live inventory ready.'}
          </p>
        </div>

        <div className="grid gap-4">
          {(isLoading ? SEEDED_OPERATOR_LOTS : data).map((lot) => (
            <Card key={lot.id} className="border-white/10 bg-[#140122] p-5">
              <div className="grid gap-4 md:grid-cols-[1.2fr_0.6fr_0.6fr_0.5fr]">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">Lot</p>
                  <h2 className="mt-2 text-xl font-bold text-white">{lot.name}</h2>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">Occupancy</p>
                  <p className="mt-2 text-xl font-semibold text-white">{lot.occupancy}%</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">Revenue</p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    ₹{lot.revenue.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">Status</p>
                  <p className="mt-2 rounded-full bg-[#C9FF3F]/10 px-3 py-1 text-center text-sm font-semibold text-[#C9FF3F]">
                    {lot.status}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
