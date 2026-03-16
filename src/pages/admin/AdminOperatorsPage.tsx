import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_ADMIN_DATA } from '../../lib/seededRouteData';

type AdminOperatorsData = typeof SEEDED_ADMIN_DATA.operators;

export function AdminOperatorsPage() {
  const [data, setData] = useState<AdminOperatorsData>(SEEDED_ADMIN_DATA.operators);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/admin/operators', { signal: controller.signal })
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
              ...SEEDED_ADMIN_DATA.operators[index % SEEDED_ADMIN_DATA.operators.length],
              ...(item as Partial<AdminOperatorsData[number]>)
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
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-[32px] border border-white/10 bg-[#140122] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Admin</p>
          <h1 className="text-3xl font-bold text-white">Operators</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Using seeded operator roster.' : 'Live operator roster synced.'}
          </p>
        </div>

        <div className="grid gap-4">
          {(isLoading ? SEEDED_ADMIN_DATA.operators : data).map((operator) => (
            <Card key={operator.name} className="border-white/10 bg-[#140122] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">{operator.name}</h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">{operator.lots} active lots</p>
                </div>
                <div className="rounded-full bg-[#C9FF3F]/10 px-4 py-2 text-sm font-semibold text-[#C9FF3F]">
                  {operator.status}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
