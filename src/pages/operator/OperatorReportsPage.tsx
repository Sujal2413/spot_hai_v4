import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_OPERATOR_REPORTS } from '../../lib/seededRouteData';

type OperatorReportsData = typeof SEEDED_OPERATOR_REPORTS;

export function OperatorReportsPage() {
  const [data, setData] = useState<OperatorReportsData>(SEEDED_OPERATOR_REPORTS);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/analytics/operator', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((liveData) => {
        setData({
          ...SEEDED_OPERATOR_REPORTS,
          ...(liveData as Partial<OperatorReportsData>)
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
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Operator</p>
          <h1 className="text-3xl font-bold text-white">Reports</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Using seeded analytics.' : 'Live analytics synced.'}
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            ['Average Occupancy', `${data.avgOccupancy}%`],
            ['Repeat Drivers', `${data.repeatDrivers}%`],
            ['Incidents', `${data.incidents}`]
          ].map(([label, value]) => (
            <Card key={label} className="border-white/10 bg-[#140122] p-5">
              <p className="text-sm text-[#94A3B8]">{label}</p>
              <p className="mt-2 text-3xl font-bold text-white">{value}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {(isLoading ? SEEDED_OPERATOR_REPORTS.days : data.days).map((day) => (
            <Card key={day.label} className="border-white/10 bg-[#140122] p-5 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">{day.label}</p>
              <p className="mt-3 text-2xl font-bold text-[#FFC92C]">
                ₹{day.revenue.toLocaleString('en-IN')}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
