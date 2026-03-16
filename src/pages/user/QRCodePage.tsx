import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircleIcon,
  CopyIcon,
  DownloadIcon,
  MapPinIcon,
  CarIcon,
  ClockIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AppView, Booking } from '../../lib/types';
import { bookings } from '../../lib/mockData';
interface QRCodePageProps {
  navigate: (view: AppView) => void;
  bookingId: string;
  booking?: Booking;
}
export function QRCodePage({ navigate, bookingId, booking }: QRCodePageProps) {
  const activeBooking = booking || bookings.find((b) => b.id === bookingId) || bookings[0];
  const generateQRPattern = () => {
    const pattern = [];
    for (let i = 0; i < 100; i++) {
      const isTopLeft = i % 10 < 3 && Math.floor(i / 10) < 3;
      const isTopRight = i % 10 > 6 && Math.floor(i / 10) < 3;
      const isBottomLeft = i % 10 < 3 && Math.floor(i / 10) > 6;
      let isBlack = false;
      if (isTopLeft || isTopRight || isBottomLeft) {
        if (
        i % 10 === 0 ||
        i % 10 === 2 ||
        i % 10 === 7 ||
        i % 10 === 9 ||
        Math.floor(i / 10) === 0 ||
        Math.floor(i / 10) === 2 ||
        Math.floor(i / 10) === 7 ||
        Math.floor(i / 10) === 9)
        {
          isBlack = true;
        }
        if (
        i % 10 === 1 && Math.floor(i / 10) === 1 ||
        i % 10 === 8 && Math.floor(i / 10) === 1 ||
        i % 10 === 1 && Math.floor(i / 10) === 8)
        {
          isBlack = true;
        }
      } else {
        isBlack = Math.random() > 0.5;
      }
      pattern.push(
        <div
          key={i}
          className={`w-full h-full ${isBlack ? 'bg-[#0B0114]' : 'bg-white'}`} />

      );
    }
    return pattern;
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden">
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.9
        }}
        animate={{
          opacity: 1,
          scale: 1
        }}
        transition={{
          duration: 0.5,
          type: 'spring'
        }}
        className="w-full max-w-md">

        {/* Verification Panel (Top) */}
        <div className="bg-[#1A0232] rounded-t-3xl border border-white/10 border-b-0 p-6 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FFC92C] to-[#C9FF3F]" />

          <motion.div
            initial={{
              scale: 0
            }}
            animate={{
              scale: 1
            }}
            transition={{
              delay: 0.2,
              type: 'spring'
            }}
            className="w-16 h-16 bg-[#C9FF3F]/20 rounded-full flex items-center justify-center mb-4 text-[#C9FF3F]">

            <CheckCircleIcon className="w-8 h-8" />
          </motion.div>

          <h1 className="text-2xl font-bold text-white mb-1 font-heading">
            {activeBooking.userName}
          </h1>
          <Badge
            variant="warning"
            className="mb-4 text-xs px-3 py-1 uppercase tracking-wider">

            Active Pass
          </Badge>

          <div className="w-full grid grid-cols-2 gap-4 bg-[#0B0114]/50 rounded-xl p-4 border border-white/5">
            <div className="text-left">
              <p className="text-xs text-[#94A3B8] mb-1 flex items-center">
                <CarIcon className="w-3 h-3 mr-1" /> Vehicle
              </p>
              <p className="font-bold text-white">{activeBooking.vehicleNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#94A3B8] mb-1 flex items-center justify-end">
                <ClockIcon className="w-3 h-3 mr-1" /> Valid Until
              </p>
              <p className="font-bold text-white">
                {new Date(activeBooking.endTime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Ticket Card */}
        <Card className="rounded-t-none rounded-b-3xl overflow-hidden relative border-white/10 shadow-2xl">
          {/* Ticket styling cutouts */}
          <div className="absolute top-0 -left-4 w-8 h-8 bg-[#0B0114] rounded-full z-10 transform -translate-y-1/2"></div>
          <div className="absolute top-0 -right-4 w-8 h-8 bg-[#0B0114] rounded-full z-10 transform -translate-y-1/2"></div>
          <div className="absolute top-0 left-4 right-4 h-[2px] border-t-2 border-dashed border-white/10"></div>

          <div className="p-8 flex flex-col items-center bg-white">
            <p className="text-sm text-gray-500 mb-4 uppercase tracking-widest font-bold">
              Scan at Gate
            </p>

            {/* Mock QR Code */}
            <motion.div
              initial={{
                opacity: 0
              }}
              animate={{
                opacity: 1
              }}
              transition={{
                delay: 0.4
              }}
              className="w-56 h-56 bg-white p-2 border-4 border-gray-100 rounded-xl mb-6 shadow-sm relative">

              <div className="w-full h-full grid grid-cols-10 grid-rows-10 gap-0">
                {generateQRPattern()}
              </div>
              {/* Scanning line animation */}
              <motion.div
                animate={{
                  y: ['0%', '100%', '0%']
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: 'linear'
                }}
                className="absolute top-0 left-0 w-full h-1 bg-[#FFC92C] shadow-[0_0_10px_#FFC92C] opacity-70" />

            </motion.div>

            <div className="flex items-center space-x-2 bg-gray-100 px-4 py-2 rounded-lg w-full justify-between">
              <span className="text-xs text-gray-500 uppercase font-bold">
                Booking ID
              </span>
              <div className="flex items-center">
                <span className="font-mono font-bold text-gray-900 tracking-wider mr-2">
                  {activeBooking.id}
                </span>
                <button className="text-gray-400 hover:text-gray-900 transition-colors">
                  <CopyIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#1A0232] border-t border-white/10">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-1 font-heading">
                {activeBooking.locationName}
              </h2>
              <p className="text-sm text-[#94A3B8] flex items-center">
                <MapPinIcon className="w-4 h-4 mr-1 shrink-0" />
                <span className="truncate">{activeBooking.locationAddress}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                <p className="text-xs text-[#94A3B8] mb-1">Assigned Slot</p>
                <p className="text-xl font-bold text-[#FFC92C]">
                  {activeBooking.slotLabel}
                </p>
                <p className="text-xs text-[#94A3B8]">Floor {activeBooking.floor}</p>
              </div>
              <div className="bg-white/5 p-3 rounded-lg border border-white/10 flex flex-col justify-center">
                <p className="text-xs text-[#94A3B8] mb-1">Duration</p>
                <p className="text-lg font-bold text-white">
                  {activeBooking.duration}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <motion.div
          initial={{
            opacity: 0,
            y: 20
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.6
          }}
          className="mt-8 space-y-4">

          <Button
            variant="primary"
            fullWidth
            size="lg"
            onClick={() => navigate('user-booking-history')}>

            View My Bookings
          </Button>
          <div className="flex space-x-4">
            <Button
              variant="outline"
              className="flex-1 bg-white/5 text-white border-white/10 hover:bg-white/10"
              onClick={() => navigate('user-search')}>

              Back to Search
            </Button>
            <Button
              variant="outline"
              className="flex-1 bg-white/5 text-white border-white/10 hover:bg-white/10"
              icon={<DownloadIcon className="w-4 h-4" />}>

              Save Pass
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </div>);

}
