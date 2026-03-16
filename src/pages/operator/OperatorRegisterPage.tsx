import React, { useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeftIcon, CheckCircleIcon, MapPinIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiFetch } from '../../lib/api';
import { AppView } from '../../lib/types';

interface OperatorRegisterPageProps {
  navigate: (view: AppView) => void;
}

type Amenity = 'EV' | 'CCTV' | 'Covered' | 'Valet' | '24-7';
type PinMode = 'display_location' | 'routing_entrance';

const DEFAULT_CENTER: [number, number] = [19.076, 72.8777];
const AMENITIES: Amenity[] = ['EV', 'CCTV', 'Covered', 'Valet', '24-7'];

function pinIcon(color: string, label: string) {
  return L.divIcon({
    html: `
      <div style="display:flex;align-items:center;gap:8px;border-radius:9999px;padding:10px 14px;background:${color};color:#0B0114;font-weight:800;box-shadow:0 12px 30px rgba(11,1,20,0.35)">
        <span>${label}</span>
      </div>
    `,
    className: 'spothai-pin-marker',
    iconSize: [122, 38],
    iconAnchor: [61, 19]
  });
}

function MapPinSetter({
  mode,
  onPick
}: {
  mode: PinMode;
  onPick: (mode: PinMode, coordinates: [number, number]) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(mode, [event.latlng.lat, event.latlng.lng]);
    }
  });

  return null;
}

export function OperatorRegisterPage({ navigate }: OperatorRegisterPageProps) {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pinMode, setPinMode] = useState<PinMode>('display_location');
  const [form, setForm] = useState({
    businessName: '',
    gstNumber: '',
    contactPhone: '',
    lotName: '',
    address: '',
    totalCapacity: '120',
    basePricePerHour: '120',
    amenities: ['CCTV', 'Covered'] as Amenity[],
    displayLocation: DEFAULT_CENTER as [number, number],
    routingEntrance: [19.0752, 72.8788] as [number, number]
  });

  const stepTitles = ['Business Details', 'Lot Details', 'Pricing', 'Submit'];

  const updateField =
    (field: keyof typeof form) =>
    (value: string | [number, number] | Amenity[]) => {
      setForm((current) => ({
        ...current,
        [field]: value
      }));
    };

  const toggleAmenity = (amenity: Amenity) => {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity]
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    const payload = {
      business_name: form.businessName || 'Vertex Mobility Partners',
      gst_number: form.gstNumber || '27AABCU9603R1ZM',
      contact_phone: form.contactPhone || '+91 98765 43210',
      lot_name: form.lotName || 'Vertex Deck BKC',
      address: form.address || 'Bandra Kurla Complex, Mumbai',
      total_capacity: Number(form.totalCapacity),
      base_price_per_hour: Number(form.basePricePerHour),
      amenities: form.amenities,
      display_location: {
        lat: form.displayLocation[0],
        lng: form.displayLocation[1]
      },
      routing_entrance: {
        lat: form.routingEntrance[0],
        lng: form.routingEntrance[1]
      }
    };

    try {
      const response = await apiFetch('/api/operator/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      toast.success('Operator registration submitted', {
        description: 'Redirecting to the operator dashboard.'
      });
    } catch (_error) {
      toast.warning('Operator API unavailable, using seeded success state.', {
        description: 'The onboarding flow still continues in demo mode.'
      });
    } finally {
      setIsSubmitting(false);
      navigate('operator-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0114] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => navigate('landing')}
            className="rounded-full border border-white/10 bg-white/5 p-3 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[#94A3B8]">
              Public onboarding
            </p>
            <h1 className="text-3xl font-bold text-white">Register your parking business</h1>
          </div>
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-4">
          {stepTitles.map((title, index) => (
            <div
              key={title}
              className={`rounded-3xl border px-4 py-4 ${
                index <= step
                  ? 'border-[#C9FF3F] bg-[#C9FF3F]/10'
                  : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <div className="mb-2 flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                    index <= step ? 'bg-[#C9FF3F] text-[#0B0114]' : 'bg-white/10 text-[#94A3B8]'
                  }`}
                >
                  {index < step ? <CheckCircleIcon className="h-4 w-4" /> : index + 1}
                </div>
                <span className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                  Step {index + 1}
                </span>
              </div>
              <p className="font-semibold text-white">{title}</p>
            </div>
          ))}
        </div>

        <Card className="border-white/10 bg-[#140122] p-6">
          {step === 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              <Input
                label="Business Name"
                value={form.businessName}
                onChange={updateField('businessName')}
              />
              <Input
                label="GST Number"
                value={form.gstNumber}
                onChange={updateField('gstNumber')}
              />
              <Input
                label="Contact Phone"
                value={form.contactPhone}
                onChange={updateField('contactPhone')}
              />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Lot Name"
                  value={form.lotName}
                  onChange={updateField('lotName')}
                />
                <Input
                  label="Total Capacity"
                  type="number"
                  value={form.totalCapacity}
                  onChange={updateField('totalCapacity')}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-[#94A3B8]">Address</label>
                <textarea
                  value={form.address}
                  onChange={(event) => updateField('address')(event.target.value)}
                  className="min-h-[120px] w-full rounded-3xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition-colors focus:border-[#FFC92C]"
                  placeholder="Street, landmark, city"
                />
              </div>
              <div className="rounded-[28px] border border-white/10 bg-[#0F011B] p-4">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setPinMode('display_location')}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      pinMode === 'display_location'
                        ? 'bg-[#FFC92C] text-[#0B0114]'
                        : 'border border-white/10 bg-white/5 text-[#94A3B8]'
                    }`}
                  >
                    Set display_location pin
                  </button>
                  <button
                    onClick={() => setPinMode('routing_entrance')}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      pinMode === 'routing_entrance'
                        ? 'bg-[#C9FF3F] text-[#0B0114]'
                        : 'border border-white/10 bg-white/5 text-[#94A3B8]'
                    }`}
                  >
                    Set routing_entrance pin
                  </button>
                  <div className="text-sm text-[#94A3B8]">
                    Click on the map to drop the active pin.
                  </div>
                </div>
                <MapContainer
                  center={form.displayLocation}
                  zoom={14}
                  scrollWheelZoom
                  className="h-[360px] rounded-[24px]"
                >
                  <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapPinSetter
                    mode={pinMode}
                    onPick={(mode, coordinates) => {
                      updateField(
                        mode === 'display_location' ? 'displayLocation' : 'routingEntrance'
                      )(coordinates);
                    }}
                  />
                  <Marker
                    position={form.displayLocation}
                    icon={pinIcon('#FFC92C', 'Display')}
                  />
                  <Marker
                    position={form.routingEntrance}
                    icon={pinIcon('#C9FF3F', 'Entrance')}
                  />
                </MapContainer>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#94A3B8]">
                    <MapPinIcon className="mb-2 h-4 w-4 text-[#FFC92C]" />
                    display_location: {form.displayLocation[0].toFixed(4)},{' '}
                    {form.displayLocation[1].toFixed(4)}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#94A3B8]">
                    <MapPinIcon className="mb-2 h-4 w-4 text-[#C9FF3F]" />
                    routing_entrance: {form.routingEntrance[0].toFixed(4)},{' '}
                    {form.routingEntrance[1].toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Base Price / Hour"
                  type="number"
                  value={form.basePricePerHour}
                  onChange={updateField('basePricePerHour')}
                />
              </div>
              <div>
                <p className="mb-3 text-sm font-medium text-[#94A3B8]">Amenities</p>
                <div className="grid gap-3 md:grid-cols-3">
                  {AMENITIES.map((amenity) => (
                    <button
                      key={amenity}
                      onClick={() => toggleAmenity(amenity)}
                      className={`rounded-3xl border px-4 py-4 text-left ${
                        form.amenities.includes(amenity)
                          ? 'border-[#C9FF3F] bg-[#C9FF3F]/10 text-white'
                          : 'border-white/10 bg-white/5 text-[#94A3B8]'
                      }`}
                    >
                      <div className="font-semibold">{amenity}</div>
                      <div className="mt-1 text-sm">
                        {form.amenities.includes(amenity) ? 'Enabled' : 'Tap to enable'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                    Business
                  </p>
                  <p className="text-lg font-semibold text-white">
                    {form.businessName || 'Vertex Mobility Partners'}
                  </p>
                  <p className="mt-2 text-sm text-[#94A3B8]">
                    GST: {form.gstNumber || '27AABCU9603R1ZM'}
                  </p>
                  <p className="text-sm text-[#94A3B8]">
                    Phone: {form.contactPhone || '+91 98765 43210'}
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                    Lot
                  </p>
                  <p className="text-lg font-semibold text-white">
                    {form.lotName || 'Vertex Deck BKC'}
                  </p>
                  <p className="mt-2 text-sm text-[#94A3B8]">
                    Capacity: {form.totalCapacity}
                  </p>
                  <p className="text-sm text-[#94A3B8]">
                    Base price: ₹{form.basePricePerHour}/hr
                  </p>
                  <p className="mt-2 text-sm text-[#94A3B8]">
                    Amenities: {form.amenities.join(', ')}
                  </p>
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#0F011B] p-5 text-sm text-[#94A3B8]">
                Submitting this creates the operator onboarding request and redirects to
                `/dashboard/operator` on success. If the backend is unavailable, demo mode
                still completes the flow with seeded data.
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => (step === 0 ? navigate('landing') : setStep((value) => value - 1))}
            >
              {step === 0 ? 'Cancel' : 'Back'}
            </Button>
            <div className="flex gap-3">
              {step < stepTitles.length - 1 ? (
                <Button variant="primary" onClick={() => setStep((value) => value + 1)}>
                  Continue
                </Button>
              ) : (
                <Button variant="primary" onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
