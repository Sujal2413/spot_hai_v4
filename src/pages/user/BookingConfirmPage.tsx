import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CalendarIcon,
  ClockIcon,
  CreditCardIcon,
  MapPinIcon,
  ShieldCheckIcon,
  Loader2Icon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import {
  AppView,
  Booking,
  BookingConflictResponse,
  BookingCreateResponse,
  BookingAlternativeSlot,
  VehicleSlotType
} from '../../lib/types';
import { apiFetch } from '../../lib/api';
import { parkingLocations, generateParkingSlots } from '../../lib/mockData';
import { BackNavigation } from '../../components/BackNavigation';
import {
  buildSeededParkingSlots,
  findSeededLotByIdOrSlug
} from '../../lib/seededRouteData';
interface BookingConfirmPageProps {
  navigate: (view: AppView) => void;
  locationId: string;
  slotId: string;
  onConfirm: (booking: Booking) => void;
}
export function BookingConfirmPage({
  navigate,
  locationId,
  slotId,
  onConfirm
}: BookingConfirmPageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState(slotId);
  const [vehicleType, setVehicleType] = useState<VehicleSlotType>('car');
  const [slotConflict, setSlotConflict] =
    useState<BookingConflictResponse | null>(null);
  const seededLocation = findSeededLotByIdOrSlug(locationId);
  const location =
    seededLocation ||
    parkingLocations.find((l) => l.id === locationId) ||
    parkingLocations[0];
  const slots = seededLocation
    ? buildSeededParkingSlots(seededLocation.id)
    : generateParkingSlots(location.id);
  const slot = slots.find((s) => s.id === selectedSlotId) || slots[0];
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState('2');
  const [vehicleNumber, setVehicleNumber] = useState('KA-01-AB-1234');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const totalCost = parseInt(duration) * location.pricePerHour;
  // Simulate fetching slot details
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  const buildBookingPayload = (created: BookingCreateResponse): Booking => {
    const startTime = new Date(`${date}T${time}:00`);
    const endTime = new Date(startTime.getTime() + parseInt(duration) * 3600000);
    return {
      id: created.id,
      locationId: location.id,
      locationName: location.name,
      locationAddress: location.address,
      slotLabel: created.slotLabel,
      floor: slot.floor,
      userId: 'user-1',
      userName: 'Rahul Sharma',
      vehicleNumber,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration: `${duration} ${parseInt(duration) === 1 ? 'hour' : 'hours'}`,
      totalCost: totalCost + 10 + Math.round(totalCost * 0.18),
      status: 'upcoming',
      qrCode: `${created.id}-QR`,
      createdAt: created.createdAt
    };
  };
  const handleAlternativeSelect = (alternative: BookingAlternativeSlot) => {
    setSelectedSlotId(alternative.id);
    setSlotConflict(null);
    toast.success(`Alternative slot ${alternative.label} selected`, {
      description: 'You can retry payment and confirmation now.'
    });
  };
  const handleConfirm = async () => {
    setIsConfirming(true);
    setSlotConflict(null);
    try {
      const response = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          lotId: location.id,
          slotId: selectedSlotId,
          userId: 'user-1',
          vehicleType,
          vehicleNumber,
          startTime: new Date(`${date}T${time}:00`).toISOString(),
          durationHours: parseInt(duration),
          totalAmount: totalCost + 10 + Math.round(totalCost * 0.18),
          paymentMethod
        })
      });
      const payload = await response.json();

      if (response.status === 409 && payload.error === 'slot_taken') {
        const conflict = payload as BookingConflictResponse;
        setSlotConflict(conflict);
        toast.error(conflict.message);
        return;
      }

      if (!response.ok) {
        throw new Error(
          payload?.message || 'Unable to confirm your booking right now.'
        );
      }

      const created = payload as BookingCreateResponse;
      const booking = buildBookingPayload(created);
      toast.success('Booking confirmed! Slot locked successfully.', {
        description: `Your slot ${created.slotLabel} is reserved.`
      });
      onConfirm(booking);
      navigate('user-qr-code');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to confirm your booking right now.';
      toast.error(message);
    } finally {
      setIsConfirming(false);
    }
  };
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0114] pb-24">
        <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <BackNavigation
                navigate={navigate}
                fallbackView="user-parking-detail" />

              <h1 className="text-lg font-bold text-white ml-2 font-heading">
                Confirm Booking
              </h1>
            </div>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Card className="p-6 animate-pulse">
            <div className="flex justify-between border-b border-white/10 pb-6 mb-6">
              <div className="flex">
                <div className="w-16 h-16 bg-white/10 rounded-lg mr-4"></div>
                <div className="space-y-2">
                  <div className="h-5 w-40 bg-white/10 rounded"></div>
                  <div className="h-4 w-60 bg-white/5 rounded"></div>
                </div>
              </div>
              <div className="h-12 w-24 bg-white/10 rounded-lg"></div>
            </div>
            <div className="h-4 w-48 bg-white/10 rounded mb-4"></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="h-10 bg-white/5 rounded"></div>
              <div className="h-10 bg-white/5 rounded"></div>
              <div className="h-10 bg-white/5 rounded"></div>
            </div>
          </Card>
          <Card className="p-6 animate-pulse h-32"></Card>
          <Card className="p-6 animate-pulse h-48"></Card>
        </div>
      </div>);

  }
  return (
    <div className="min-h-screen bg-[#0B0114] pb-24">
      {/* Header */}
      <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <BackNavigation
              navigate={navigate}
              fallbackView="user-parking-detail" />

            <h1 className="text-lg font-bold text-white ml-2 font-heading">
              Confirm Booking
            </h1>
          </div>
        </div>
      </header>

      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="space-y-6">
          {/* Location & Slot Summary */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-6 mb-6">
              <div className="flex items-start mb-4 sm:mb-0">
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 mr-4">
                  <img
                    src={location.image}
                    alt={location.name}
                    className="w-full h-full object-cover" />

                </div>
                <div>
                  <h2 className="text-lg font-bold text-white font-heading">
                    {location.name}
                  </h2>
                  <p className="text-sm text-[#94A3B8] flex items-center mt-1">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    {location.address}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right bg-[#FFC92C]/10 sm:bg-transparent p-3 sm:p-0 rounded-lg">
                <p className="text-sm text-[#94A3B8] mb-1">Selected Slot</p>
                <p className="text-2xl font-bold text-[#FFC92C]">
                  {slot.label}
                </p>
                <p className="text-xs text-[#94A3B8]">Floor {slot.floor}</p>
              </div>
            </div>

            {/* Date & Time Picker */}
            <h3 className="text-base font-bold text-white mb-4 font-heading">
              When do you need parking?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">
                  Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon className="h-5 w-5 text-[#94A3B8]" />
                  </div>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:ring-[#FFC92C] focus:border-transparent sm:text-sm" />

                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">
                  Start Time
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ClockIcon className="h-5 w-5 text-[#94A3B8]" />
                  </div>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:ring-[#FFC92C] focus:border-transparent sm:text-sm" />

                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">
                  Duration (Hours)
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:ring-[#FFC92C] focus:border-transparent sm:text-sm">

                  {[1, 2, 3, 4, 5, 6, 8, 12, 24].map((h) =>
                  <option
                    key={h}
                    value={h}
                    className="bg-[#1A0232] text-white">

                      {h} {h === 1 ? 'Hour' : 'Hours'}
                    </option>
                  )}
                </select>
              </div>
            </div>
          </Card>

          {/* Vehicle Details */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-white mb-4 font-heading">
              Vehicle Details
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#94A3B8] mb-1">
                Vehicle Type
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleSlotType)}
                className="block w-full pl-3 pr-10 py-3 bg-white/5 border border-white/10 text-white rounded-lg focus:ring-[#FFC92C] focus:border-transparent sm:text-sm">

                {['car', 'bike', 'suv'].map((option) =>
                  <option
                    key={option}
                    value={option}
                    className="bg-[#1A0232] text-white capitalize">

                    {option}
                  </option>
                )}
              </select>
            </div>
            <Input
              label="Vehicle Registration Number"
              value={vehicleNumber}
              onChange={setVehicleNumber}
              placeholder="e.g. MH-01-AB-1234" />

          </Card>

          {slotConflict &&
          <Card className="p-6 border border-[#FF4D6A]/30 bg-[#FF4D6A]/5">
              <h3 className="text-base font-bold text-white mb-2 font-heading">
                Slot just taken
              </h3>
              <p className="text-sm text-[#94A3B8] mb-4">{slotConflict.message}</p>
              <div className="space-y-3">
                {slotConflict.alternatives.map((alternative) =>
                <button
                  key={alternative.id}
                  onClick={() => handleAlternativeSelect(alternative)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left transition-colors hover:border-[#FFC92C] hover:bg-[#FFC92C]/10">

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-white">{alternative.label}</p>
                        <p className="text-sm text-[#94A3B8] capitalize">
                          Floor {alternative.floor} • {alternative.sizeCategory}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-[#C9FF3F]">
                        Available
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </Card>
          }

          {/* Payment Method */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-white mb-4 font-heading">
              Payment Method
            </h3>
            <div className="space-y-3">
              {[
              {
                id: 'upi',
                name: 'UPI (GPay, PhonePe, Paytm)',
                icon: '📱'
              },
              {
                id: 'card',
                name: 'Credit / Debit Card',
                icon: '💳'
              },
              {
                id: 'wallet',
                name: 'SpotHai Wallet (₹500 balance)',
                icon: '💰'
              }].
              map((method) =>
              <label
                key={method.id}
                className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-[#FFC92C] bg-[#FFC92C]/5' : 'border-white/10 hover:bg-white/5'}`}>

                  <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id)}
                  className="h-4 w-4 text-[#FFC92C] focus:ring-[#FFC92C] border-white/10 bg-transparent" />

                  <span className="ml-3 text-xl">{method.icon}</span>
                  <span className="ml-3 block text-sm font-medium text-white">
                    {method.name}
                  </span>
                </label>
              )}
            </div>
          </Card>

          {/* Price Breakdown */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-white mb-4 font-heading">
              Price Breakdown
            </h3>
            <div className="space-y-2 text-sm text-[#94A3B8] border-b border-white/10 pb-4 mb-4">
              <div className="flex justify-between">
                <span>
                  Parking Fee (₹{location.pricePerHour} × {duration} hrs)
                </span>
                <span className="text-white">₹{totalCost}</span>
              </div>
              <div className="flex justify-between">
                <span>Convenience Fee</span>
                <span className="text-white">₹10</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span className="text-white">
                  ₹{Math.round(totalCost * 0.18)}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-sm text-[#94A3B8] mb-1">Total Amount</p>
                <p className="text-3xl font-bold text-[#FFC92C]">
                  ₹{totalCost + 10 + Math.round(totalCost * 0.18)}
                </p>
              </div>
              <div className="flex items-center text-[#C9FF3F] text-sm">
                <ShieldCheckIcon className="w-4 h-4 mr-1" />
                Secure Payment
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-[#1A0232] border-t border-white/10 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.3)] z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-sm text-[#94A3B8]">Total to pay</p>
            <p className="text-xl font-bold text-white">
              ₹{totalCost + 10 + Math.round(totalCost * 0.18)}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={handleConfirm}
            disabled={isConfirming}
            className="px-8 min-w-[200px]">

            {isConfirming ?
            <>
                <Loader2Icon className="w-5 h-5 mr-2 animate-spin" />
                Locking Slot...
              </> :

            <>
                <CreditCardIcon className="w-5 h-5 mr-2" />
                Pay & Confirm
              </>
            }
          </Button>
        </div>
      </div>
    </div>);

}
