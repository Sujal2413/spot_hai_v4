import React, { useState } from 'react';
import { ArrowRightIcon, MapPinIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { AppView } from '../../lib/types';
interface ParkingSetupPageProps {
  navigate: (view: AppView) => void;
}
export function ParkingSetupPage({ navigate }: ParkingSetupPageProps) {
  const amenitiesList = [
  'CCTV Surveillance',
  'EV Charging',
  'Covered Parking',
  '24/7 Security',
  'Valet Service',
  'Car Wash',
  'Wheelchair Access',
  'Restrooms'];

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const toggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col">
      <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold text-white font-heading">
              Setup New Location
            </h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('operator-dashboard')}>

              Skip for Now
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2 font-heading">
            Location Details
          </h2>
          <p className="text-[#94A3B8]">
            Enter the basic information about your parking facility.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 font-heading">
                Basic Info
              </h3>
              <div className="space-y-4">
                <Input
                  label="Location Name"
                  placeholder="e.g. Central Mall Parking" />

                <div className="relative">
                  <Input
                    label="Full Address"
                    icon={<MapPinIcon className="w-5 h-5" />}
                    placeholder="123 Main Street" />

                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="City" placeholder="Bangalore" />
                  <Input label="Pincode" placeholder="560001" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 font-heading">
                Capacity & Pricing
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <Input
                  label="Total Capacity (Slots)"
                  type="number"
                  placeholder="100" />

                <Input label="Number of Floors" type="number" placeholder="1" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Price per Hour (₹)"
                  type="number"
                  placeholder="40" />

                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">
                    Operating Hours
                  </label>
                  <select className="block w-full pl-3 pr-10 py-3 bg-white/5 border border-white/10 text-white rounded-lg focus:ring-[#FFC92C] focus:border-transparent sm:text-sm">
                    <option className="bg-[#1A0232]">24/7</option>
                    <option className="bg-[#1A0232]">6:00 AM - 11:00 PM</option>
                    <option className="bg-[#1A0232]">8:00 AM - 10:00 PM</option>
                    <option className="bg-[#1A0232]">Custom</option>
                  </select>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 font-heading">
                Amenities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {amenitiesList.map((amenity) =>
                <label
                  key={amenity}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors text-sm ${selectedAmenities.includes(amenity) ? 'border-[#FFC92C] bg-[#FFC92C]/10 text-[#FFC92C] font-medium' : 'border-white/10 hover:bg-white/5 text-[#94A3B8]'}`}>

                    <input
                    type="checkbox"
                    className="hidden"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)} />

                    <div
                    className={`w-4 h-4 rounded border mr-2 flex items-center justify-center ${selectedAmenities.includes(amenity) ? 'bg-[#FFC92C] border-[#FFC92C]' : 'border-white/20'}`}>

                      {selectedAmenities.includes(amenity) &&
                    <svg
                      className="w-3 h-3 text-[#0B0114]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">

                          <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7" />

                        </svg>
                    }
                    </div>
                    {amenity}
                  </label>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="p-6 bg-[#FFC92C] text-[#0B0114] border-none">
                <h3 className="text-lg font-bold mb-2 font-heading">
                  Next Step: Layout Builder
                </h3>
                <p className="text-[#0B0114]/70 text-sm mb-6">
                  After saving these details, you'll use our interactive tool to
                  map out your parking slots, entry/exit points, and driveways.
                </p>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => navigate('operator-layout-builder')}
                  icon={<ArrowRightIcon className="w-4 h-4" />}
                  className="bg-[#0B0114] text-[#FFC92C] hover:bg-[#0B0114]/80">

                  Continue to Layout Builder
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>);

}