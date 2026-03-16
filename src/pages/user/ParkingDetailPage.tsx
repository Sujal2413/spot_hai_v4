import React, { useEffect, useState } from 'react';
import {
  ArrowLeftIcon,
  MapPinIcon,
  StarIcon,
  ClockIcon,
  ShieldCheckIcon,
  ZapIcon,
  InfoIcon,
  ChevronRightIcon,
  CarIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { AppView, ParkingSlot } from '../../lib/types';
import { parkingLocations, generateParkingSlots } from '../../lib/mockData';
import {
  buildSeededParkingSlots,
  findSeededLotByIdOrSlug
} from '../../lib/seededRouteData';
interface ParkingDetailPageProps {
  navigate: (view: AppView) => void;
  locationId: string;
  onSelectSlot: (slotId: string) => void;
}
export function ParkingDetailPage({
  navigate,
  locationId,
  onSelectSlot
}: ParkingDetailPageProps) {
  const seededLocation = findSeededLotByIdOrSlug(locationId);
  const location =
    seededLocation ||
    parkingLocations.find((l) => l.id === locationId) ||
    parkingLocations[0];
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  useEffect(() => {
    setSlots(
      seededLocation
        ? buildSeededParkingSlots(seededLocation.id)
        : generateParkingSlots(location.id)
    );
  }, [location.id, seededLocation]);
  const floorSlots = slots.filter((s) => s.floor === selectedFloor);
  const handleContinue = () => {
    if (selectedSlotId) {
      onSelectSlot(selectedSlotId);
      navigate('user-booking-confirm');
    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] pb-24">
      {/* Header Image & Nav */}
      <div className="relative h-64 md:h-80 w-full">
        <img
          src={location.image}
          alt={location.name}
          className="w-full h-full object-cover" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0114] via-[#0B0114]/50 to-transparent"></div>

        <button
          onClick={() => navigate('user-search')}
          className="absolute top-6 left-4 sm:left-6 w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors">

          <ArrowLeftIcon className="w-5 h-5" />
        </button>

        <div className="absolute bottom-0 left-0 w-full p-4 sm:p-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex justify-between items-end">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Badge
                  variant={location.availableSlots > 0 ? 'success' : 'error'}>

                  {location.availableSlots} Spots Available
                </Badge>
                <div className="flex items-center bg-white/10 backdrop-blur-md px-2 py-0.5 rounded text-sm text-[#FFC92C]">
                  <StarIcon className="w-3.5 h-3.5 text-[#FFC92C] mr-1 fill-current" />
                  {location.rating}
                </div>
              </div>
              <h1 className="text-3xl font-bold text-white mb-1 font-heading">
                {location.name}
              </h1>
              <p className="text-[#94A3B8] flex items-center text-sm sm:text-base">
                <MapPinIcon className="w-4 h-4 mr-1" />
                {location.address} • {location.distance}
              </p>
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-[#94A3B8] text-sm mb-1">Price</p>
              <p className="text-3xl font-bold text-white">
                ₹{location.pricePerHour}
                <span className="text-lg font-normal text-[#94A3B8]">/hr</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 sm:hidden mb-6">
              <p className="text-[#94A3B8] text-sm mb-1">Price</p>
              <p className="text-3xl font-bold text-white">
                ₹{location.pricePerHour}
                <span className="text-lg font-normal text-[#94A3B8]">/hr</span>
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-white mb-4 font-heading">
                Details
              </h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <ClockIcon className="w-5 h-5 text-[#94A3B8] mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      Operating Hours
                    </p>
                    <p className="text-sm text-[#94A3B8]">
                      {location.operatingHours}
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <ShieldCheckIcon className="w-5 h-5 text-[#94A3B8] mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-white">Operator</p>
                    <p className="text-sm text-[#94A3B8]">
                      {location.operatorName}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-white mb-4 font-heading">
                Amenities
              </h3>
              <div className="flex flex-wrap gap-2">
                {location.amenities.map((amenity, i) =>
                <span
                  key={i}
                  className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-[#94A3B8]">

                    {amenity === 'EV Charging' &&
                  <ZapIcon className="w-3.5 h-3.5 mr-1.5 text-[#FFC92C]" />
                  }
                    {amenity}
                  </span>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column - Slot Selection */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white font-heading">
                    Select a Slot
                  </h2>
                  <p className="text-sm text-[#94A3B8]">
                    Choose your preferred parking space
                  </p>
                </div>

                {location.floors > 1 &&
                <div className="mt-4 sm:mt-0 flex space-x-2 bg-white/5 p-1 rounded-lg border border-white/10">
                    {Array.from({
                    length: location.floors
                  }).map((_, i) =>
                  <button
                    key={i}
                    onClick={() => setSelectedFloor(i + 1)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${selectedFloor === i + 1 ? 'bg-[#FFC92C] text-[#0B0114] shadow-sm' : 'text-[#94A3B8] hover:text-white'}`}>

                        Floor {i + 1}
                      </button>
                  )}
                  </div>
                }
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 mb-8 text-sm text-[#94A3B8]">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded bg-white/5 border border-white/10 mr-2"></div>{' '}
                  Available
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded bg-white/5 opacity-40 border border-white/10 mr-2"></div>{' '}
                  Occupied
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded bg-[#FFC92C] border border-[#FFC92C] mr-2"></div>{' '}
                  Selected
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded bg-[#FFC92C]/10 border border-[#FFC92C]/30 mr-2 flex items-center justify-center">
                    <ZapIcon className="w-3 h-3 text-[#FFC92C]" />
                  </div>{' '}
                  EV
                </div>
              </div>

              {/* Parking Grid Visualization */}
              <div className="bg-[#1A0232] p-6 rounded-xl border border-white/10 overflow-x-auto">
                <div className="min-w-[500px]">
                  {/* Road indicator */}
                  <div className="h-12 border-y-2 border-dashed border-white/10 mb-8 flex items-center justify-center relative">
                    <span className="bg-[#1A0232] px-4 text-[#94A3B8] font-medium text-sm tracking-widest uppercase">
                      Driveway
                    </span>
                    <div className="absolute left-4 w-8 h-8 rounded-full border-2 border-white/10 flex items-center justify-center text-[#94A3B8]">
                      <ArrowLeftIcon className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Slots Grid */}
                  <div className="grid grid-cols-8 gap-3">
                    {floorSlots.map((slot) => {
                      const isAvailable = slot.status === 'available';
                      const isSelected = selectedSlotId === slot.id;
                      const isEV = slot.type === 'ev';
                      return (
                        <button
                          key={slot.id}
                          disabled={!isAvailable}
                          onClick={() =>
                          isAvailable && setSelectedSlotId(slot.id)
                          }
                          className={`
                            relative h-20 rounded-md border-2 transition-all flex flex-col items-center justify-center
                            ${!isAvailable ? 'bg-white/5 border-white/10 opacity-30 cursor-not-allowed' : ''}
                            ${isAvailable && !isSelected ? 'bg-white/5 border-white/10 hover:border-[#FFC92C] hover:shadow-lg hover:shadow-[#FFC92C]/10 cursor-pointer' : ''}
                            ${isSelected ? 'bg-[#FFC92C] border-[#FFC92C] text-[#0B0114] shadow-lg shadow-[#FFC92C]/20 transform scale-105 z-10' : ''}
                            ${isEV && isAvailable && !isSelected ? 'bg-[#FFC92C]/10 border-[#FFC92C]/20' : ''}
                          `}>

                          <span
                            className={`text-xs font-bold ${isSelected ? 'text-[#0B0114]' : 'text-[#94A3B8]'}`}>

                            {slot.label}
                          </span>
                          {isEV &&
                          <ZapIcon
                            className={`w-4 h-4 mt-1 ${isSelected ? 'text-[#0B0114]' : 'text-[#FFC92C]'}`} />

                          }
                          {!isAvailable &&
                          <div className="absolute inset-0 flex items-center justify-center">
                              <CarIcon className="w-8 h-8 text-[#94A3B8]/30" />
                            </div>
                          }
                        </button>);

                    })}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-[#1A0232] border-t border-white/10 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.3)] z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            {selectedSlotId ?
            <>
                <p className="text-sm text-[#94A3B8]">Selected Slot</p>
                <p className="text-lg font-bold text-[#FFC92C]">
                  {slots.find((s) => s.id === selectedSlotId)?.label}
                </p>
              </> :

            <p className="text-[#94A3B8]">Please select a slot to continue</p>
            }
          </div>
          <Button
            variant="primary"
            size="lg"
            disabled={!selectedSlotId}
            onClick={handleContinue}
            icon={<ChevronRightIcon className="w-5 h-5" />}
            className="px-8">

            Continue to Book
          </Button>
        </div>
      </div>
    </div>);

}
