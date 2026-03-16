import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SEEDED_PRICING_RULES } from '../../lib/seededRouteData';

type PricingRulesData = typeof SEEDED_PRICING_RULES;

export function OperatorPricingPage() {
  const [data, setData] = useState<PricingRulesData>(SEEDED_PRICING_RULES);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    apiFetch('/api/pricing', { signal: controller.signal })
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
              ...SEEDED_PRICING_RULES[index % SEEDED_PRICING_RULES.length],
              ...(item as Partial<PricingRulesData[number]>)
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
          <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">Operator</p>
          <h1 className="text-3xl font-bold text-white">Pricing rules</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            {fetchFailed ? 'Using seeded pricing rules.' : 'Live pricing synced.'}
          </p>
        </div>

        <div className="grid gap-4">
          {(isLoading ? SEEDED_PRICING_RULES : data).map((rule) => (
            <Card key={rule.id} className="border-white/10 bg-[#140122] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">{rule.id}</p>
                  <h2 className="mt-2 text-xl font-bold text-white">{rule.label}</h2>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-[#FFC92C]">₹{rule.price}</p>
                  <p className="text-sm text-[#94A3B8]">{rule.active ? 'Active' : 'Draft'}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
