import React, { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  FilterIcon,
  MapIcon,
  MapPinIcon,
  SearchIcon,
  SlidersHorizontalIcon
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SkeletonCard } from '../../components/SkeletonCard';
import { apiFetch } from '../../lib/api';
import { buildParkingPath, navigateToPath } from '../../lib/navigation';
import { SEEDED_LOTS, SeededLot } from '../../lib/seededRouteData';
import { AppView } from '../../lib/types';

interface FindParkingPageProps {
  navigate: (view: AppView) => void;
  onSelectLocation: (id: string) => void;
}

const MUMBAI_CENTER: [number, number] = [19.076, 72.8777];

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
      if (
        !candidate.id ||
        !candidate.name ||
        typeof candidate.lat !== 'number' ||
        typeof candidate.lng !== 'number'
      ) {
        return null;
      }

      return {
        ...SEEDED_LOTS.find((seed) => seed.id === candidate.id),
        ...candidate
      } as SeededLot;
    })
    .filter(Boolean) as SeededLot[];
}

function createLotIcon(lot: SeededLot) {
  const color =
    lot.availableSlots > lot.totalSlots * 0.5
      ? '#C9FF3F'
      : lot.availableSlots > lot.totalSlots * 0.2
      ? '#FFC92C'
      : '#FF4D6A';

  return L.divIcon({
    html: `
      <div style="background:${color};color:#0B0114;border-radius:9999px;padding:10px 16px;font-weight:800;box-shadow:0 10px 30px rgba(11,1,20,0.35);border:2px solid rgba(11,1,20,0.2)">
        ₹${lot.pricePerHour}
      </div>
    `,
    className: 'spothai-pill-marker',
    iconSize: [84, 42],
    iconAnchor: [42, 21]
  });
}

export function FindParkingPage({
  navigate,
  onSelectLocation
}: FindParkingPageProps) {
  const [lots, setLots] = useState<SeededLot[]>(SEEDED_LOTS);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<'car' | 'bike' | 'suv'>('car');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadLots() {
      try {
        const response = await apiFetch('/api/operator/lots');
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
  }, []);

  const filteredLots = lots.filter((lot) => {
    const matchesQuery =
      !query ||
      lot.name.toLowerCase().includes(query.toLowerCase()) ||
      lot.address.toLowerCase().includes(query.toLowerCase());
    const matchesVehicle = lot.vehicleTypes.includes(vehicleFilter);
    return matchesQuery && matchesVehicle;
  });

  return (
    <div className="min-h-screen bg-[#0B0114] text-white">
      <header className="sticky top-0 z-[1000] border-b border-white/10 bg-[#0B0114]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate('landing')}
            className="rounded-full border border-white/10 bg-white/5 p-3 text-[#FFC92C] transition-colors hover:bg-white/10"
          >
            <MapIcon className="h-5 w-5" />
          </button>
          <div className="flex flex-1 items-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-3">
            <SearchIcon className="mr-3 h-5 w-5 text-[#94A3B8]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent text-white outline-none placeholder:text-[#94A3B8]"
              placeholder="Search BKC, Powai, airport parking"
            />
          </div>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => setDrawerOpen((value) => !value)}
            icon={<SlidersHorizontalIcon className="h-4 w-4" />}
          >
            Filters
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.3fr_0.9fr] lg:px-8">
        <Card className="overflow-hidden border-white/10 bg-[#140122] p-2">
          {isLoading ? (
            <div className="h-[560px] animate-pulse rounded-[28px] bg-white/[0.06]" />
          ) : (
            <MapContainer
              center={MUMBAI_CENTER}
              zoom={12}
              scrollWheelZoom
              className="h-[560px] rounded-[28px]"
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredLots.map((lot) => (
                <Marker
                  key={lot.id}
                  position={[lot.lat, lot.lng]}
                  icon={createLotIcon(lot)}
                  eventHandlers={{
                    click: () => {
                      onSelectLocation(lot.id);
                      navigateToPath(buildParkingPath(lot.id));
                    }
                  }}
                />
              ))}
            </MapContainer>
          )}
        </Card>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-[#140122] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">
                  Discovery
                </p>
                <h1 className="text-2xl font-bold text-white">Find Parking</h1>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  navigateToPath(
                    `/search?query=${encodeURIComponent(query)}&vehicle=${vehicleFilter}`
                  )
                }
                icon={<FilterIcon className="h-4 w-4" />}
              >
                Results
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['car', 'bike', 'suv'] as const).map((vehicle) => (
                <button
                  key={vehicle}
                  onClick={() => setVehicleFilter(vehicle)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    vehicleFilter === vehicle
                      ? 'bg-[#C9FF3F] text-[#0B0114]'
                      : 'border border-white/10 bg-white/5 text-[#94A3B8]'
                  }`}
                >
                  {vehicle.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {isLoading
            ? Array.from({ length: 3 }, (_, index) => (
                <SkeletonCard key={index} className="min-h-[240px]" />
              ))
            : filteredLots.map((lot) => (
                <Card
                  key={lot.id}
                  className="overflow-hidden border-white/10 bg-[#140122] p-5"
                >
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="mb-2 inline-flex rounded-full bg-[#C9FF3F]/10 px-3 py-1 text-xs font-semibold text-[#C9FF3F]">
                        {lot.availableSlots}/{lot.totalSlots} open now
                      </p>
                      <h2 className="text-xl font-bold text-white">{lot.name}</h2>
                      <p className="mt-2 flex items-center text-sm text-[#94A3B8]">
                        <MapPinIcon className="mr-2 h-4 w-4" />
                        {lot.address}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#FFC92C]">₹{lot.pricePerHour}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                        per hour
                      </p>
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
                  <div className="flex gap-3">
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => {
                        onSelectLocation(lot.id);
                        navigateToPath(buildParkingPath(lot.id));
                      }}
                    >
                      View Lot
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => navigateToPath(`/search?location=${encodeURIComponent(lot.name)}`)}
                    >
                      Compare
                    </Button>
                  </div>
                </Card>
              ))}
        </div>
      </div>

      <div
        className={`fixed inset-x-4 bottom-4 z-[1100] rounded-[28px] border border-white/10 bg-[#140122]/95 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          drawerOpen ? 'translate-y-0' : 'translate-y-[120%]'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Mobility Tray</h2>
          <button className="text-sm text-[#94A3B8]" onClick={() => setDrawerOpen(false)}>
            Close
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {['EV Charging', 'Covered', 'Valet', '24/7'].map((filter) => (
            <div
              key={filter}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#94A3B8]"
            >
              {filter}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
