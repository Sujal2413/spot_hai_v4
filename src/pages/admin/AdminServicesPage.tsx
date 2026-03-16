import React, { useEffect, useState } from 'react';
import { ActivityIcon } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { apiFetch } from '../../lib/api';
import { SERVICES_LIST } from '../../lib/seededRouteData';

interface ServiceRow {
  name: string;
  port: number;
  status: 'healthy' | 'degraded' | 'offline' | 'unknown';
  lastChecked: string;
}

function getFallbackServices(): ServiceRow[] {
  const timestamp = new Date().toLocaleTimeString();
  return SERVICES_LIST.map((service) => ({
    ...service,
    status: 'unknown',
    lastChecked: timestamp
  }));
}

function normalizeStatus(payload: unknown): ServiceRow[] {
  const timestamp = new Date().toLocaleTimeString();

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return getFallbackServices();
  }

  const statusMap = payload as Record<
    string,
    { healthy?: boolean; status?: string; lastChecked?: string | number }
  >;

  return SERVICES_LIST.map((service) => {
    const candidate = statusMap[service.name];
    let status: ServiceRow['status'] = 'unknown';

    if (candidate) {
      if (candidate.healthy === true || candidate.status === 'healthy') {
        status = 'healthy';
      } else if (candidate.status === 'degraded') {
        status = 'degraded';
      } else if (candidate.healthy === false || candidate.status === 'offline') {
        status = 'offline';
      }
    }

    const checkedAt =
      typeof candidate?.lastChecked === 'number'
        ? new Date(candidate.lastChecked).toLocaleTimeString()
        : candidate?.lastChecked
        ? new Date(candidate.lastChecked).toLocaleTimeString()
        : timestamp;

    return {
      ...service,
      status,
      lastChecked: checkedAt
    };
  });
}

export function AdminServicesPage() {
  const [services, setServices] = useState<ServiceRow[]>(getFallbackServices());
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    async function loadStatus(signal?: AbortSignal) {
      try {
        const response = await apiFetch('/api/gateway/status', { signal });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        setServices(normalizeStatus(payload));
        setFetchFailed(false);
      } catch (_error) {
        setServices(getFallbackServices());
        setFetchFailed(true);
      } finally {
        setIsLoading(false);
      }
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    loadStatus(controller.signal).finally(() => {
      window.clearTimeout(timeout);
    });

    const intervalId = window.setInterval(() => {
      loadStatus();
    }, 10000);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0114] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 rounded-[32px] border border-white/10 bg-[#140122] p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[#C9FF3F]/10 p-3">
              <ActivityIcon className="h-5 w-5 text-[#C9FF3F]" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">
                Admin
              </p>
              <h1 className="text-3xl font-bold text-white">Service health monitor</h1>
              <p className="mt-2 text-sm text-[#94A3B8]">
                {fetchFailed ? 'Gateway status unavailable, showing unknown states.' : 'Gateway status polling every 10 seconds.'}
              </p>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden border-white/10 bg-[#140122]">
          <div className="grid grid-cols-[1.5fr_0.6fr_0.7fr_0.8fr] gap-4 border-b border-white/10 px-6 py-4 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
            <span>Service</span>
            <span>Port</span>
            <span>Status</span>
            <span>Last Checked</span>
          </div>
          <div>
            {(isLoading ? getFallbackServices() : services).map((service) => {
              const dotColor =
                service.status === 'healthy'
                  ? 'bg-[#C9FF3F]'
                  : service.status === 'degraded'
                  ? 'bg-[#FFC92C]'
                  : service.status === 'offline'
                  ? 'bg-[#FF4D6A]'
                  : 'bg-[#64748B]';

              return (
                <div
                  key={service.name}
                  className="grid grid-cols-[1.5fr_0.6fr_0.7fr_0.8fr] gap-4 border-b border-white/10 px-6 py-5 text-sm last:border-b-0"
                >
                  <span className="font-semibold text-white">{service.name}</span>
                  <span className="text-[#94A3B8]">{service.port}</span>
                  <span className="flex items-center gap-2 capitalize text-white">
                    <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                    {service.status}
                  </span>
                  <span className="text-[#94A3B8]">{service.lastChecked}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
