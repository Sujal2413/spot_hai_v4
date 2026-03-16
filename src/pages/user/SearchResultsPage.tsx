import React, { useEffect, useState } from 'react';
import { FilterIcon, MapPinIcon, SearchIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SkeletonCard } from '../../components/SkeletonCard';
import { apiFetch } from '../../lib/api';
import { buildParkingPath, navigateToPath } from '../../lib/navigation';
import { SEEDED_LOTS, SeededLot } from '../../lib/seededRouteData';
import { AppView } from '../../lib/types';

interface SearchResultsPageProps {
  navigate: (view: AppView) => void;
  onSelectLocation: (id: string) => void;
}

function normalizeLots(payload: unknown) {
  if (!Array.isArray(payload)) {
    return SEEDED_LOTS;
  }

  return payload
    .map((lot) => {
      if (!lot || typeof lot !== 'object') {
        return null;
      }

      const candidate = lot as Partial<SeededLot>;
      if (!candidate.id || !candidate.name) {
        return null;
      }

      return {
        ...SEEDED_LOTS.find((seed) => seed.id === candidate.id),
        ...candidate
      } as SeededLot;
    })
    .filter(Boolean) as SeededLot[];
}

export function SearchResultsPage({
  navigate,
  onSelectLocation
}: SearchResultsPageProps) {
  const [lots, setLots] = useState<SeededLot[]>(SEEDED_LOTS);
  const [isLoading, setIsLoading] = useState(true);

  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const query = params.get('query') || '';
  const vehicle = params.get('vehicle') || 'car';
  const location = params.get('location') || '';

  useEffect(() => {
    let ignore = false;

    async function loadLots() {
      const searchParams = new URLSearchParams();
      if (query) {
        searchParams.set('query', query);
      }
      if (vehicle) {
        searchParams.set('vehicle', vehicle);
      }
      if (location) {
        searchParams.set('location', location);
      }

      try {
        const response = await apiFetch(`/api/operator/lots?${searchParams.toString()}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        if (!ignore) {
          const normalized = normalizeLots(payload);
          setLots(normalized.length > 0 ? normalized : SEEDED_LOTS);
        }
      } catch (_error) {
        if (!ignore) {
          setLots(SEEDED_LOTS);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadLots();
    return () => {
      ignore = true;
    };
  }, [location, query, vehicle]);

  const filteredLots = lots.filter((lot) => {
    const matchesQuery =
      !query ||
      lot.name.toLowerCase().includes(query.toLowerCase()) ||
      lot.address.toLowerCase().includes(query.toLowerCase());
    const matchesVehicle = !vehicle || lot.vehicleTypes.includes(vehicle as 'car' | 'bike' | 'suv');
    const matchesLocation =
      !location || lot.address.toLowerCase().includes(location.toLowerCase());
    return matchesQuery && matchesVehicle && matchesLocation;
  });

  return (
    <div className="min-h-screen bg-[#0B0114] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 rounded-[32px] border border-white/10 bg-[#140122] p-5">
          <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">
                Search Results
              </p>
              <h1 className="text-3xl font-bold text-white">Available lots near you</h1>
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate('user-search')}>
                Back to Map
              </Button>
              <Button variant="outline" icon={<FilterIcon className="h-4 w-4" />}>
                Filters
              </Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="mb-1 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                Query
              </p>
              <div className="flex items-center gap-2 text-sm text-white">
                <SearchIcon className="h-4 w-4 text-[#FFC92C]" />
                {query || 'All Mumbai lots'}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="mb-1 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                Vehicle
              </p>
              <div className="text-sm text-white">{vehicle.toUpperCase()}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="mb-1 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                Area
              </p>
              <div className="text-sm text-white">{location || 'Mumbai Metro'}</div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {isLoading
            ? Array.from({ length: 4 }, (_, index) => (
                <SkeletonCard key={index} className="min-h-[320px]" />
              ))
            : filteredLots.map((lot) => (
                <Card
                  key={lot.id}
                  className="overflow-hidden border-white/10 bg-[#140122] p-5"
                >
                  <img
                    src={lot.image}
                    alt={lot.name}
                    className="mb-5 h-52 w-full rounded-[24px] object-cover"
                  />
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{lot.name}</h2>
                      <p className="mt-2 flex items-center text-sm text-[#94A3B8]">
                        <MapPinIcon className="mr-2 h-4 w-4" />
                        {lot.address}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FFC92C]/10 px-4 py-3 text-right">
                      <p className="text-2xl font-bold text-[#FFC92C]">₹{lot.pricePerHour}</p>
                      <p className="text-xs text-[#94A3B8]">per hour</p>
                    </div>
                  </div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {lot.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[#94A3B8]"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <div className="mb-5 flex items-center justify-between text-sm">
                    <span className="text-[#94A3B8]">
                      {lot.availableSlots}/{lot.totalSlots} slots available
                    </span>
                    <span className="text-[#C9FF3F]">{lot.rating.toFixed(1)} rating</span>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => {
                        onSelectLocation(lot.id);
                        navigateToPath(buildParkingPath(lot.id));
                      }}
                    >
                      /parking/{lot.slug}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => navigateToPath(`/booking?lot=${lot.id}`)}
                    >
                      /booking?lot={lot.id}
                    </Button>
                  </div>
                </Card>
              ))}
        </div>
      </div>
    </div>
  );
}
