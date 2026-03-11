import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  QrCodeIcon,
  NavigationIcon,
  PhoneIcon,
  AlertTriangleIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AppView } from '../../lib/types';
import { bookings } from '../../lib/mockData';
import { BackNavigation } from '../../components/BackNavigation';
interface BookingHistoryPageProps {
  navigate: (view: AppView) => void;
  onViewQR: (bookingId: string) => void;
}
export function BookingHistoryPage({
  navigate,
  onViewQR
}: BookingHistoryPageProps) {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Active', 'Upcoming', 'Completed', 'Cancelled'];
  const userBookings = bookings.filter((b) => b.userId === 'user-1');
  const filteredBookings = userBookings.filter((b) => {
    if (activeTab === 'All') return true;
    return b.status.toLowerCase() === activeTab.toLowerCase();
  });
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'upcoming':
        return 'warning';
      case 'completed':
        return 'neutral';
      case 'cancelled':
        return 'error';
      default:
        return 'neutral';
    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col">
      <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <BackNavigation navigate={navigate} fallbackView="user-search" />
            <h1 className="text-xl font-bold text-white ml-4 font-heading">
              My Bookings
            </h1>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex overflow-x-auto pb-4 mb-2 hide-scrollbar space-x-2">
          {tabs.map((tab) =>
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === tab ? 'bg-[#FFC92C] text-[#0B0114] shadow-sm' : 'bg-white/5 text-[#94A3B8] border border-white/10 hover:bg-white/10'}`}>

              {tab}
            </button>
          )}
        </div>

        <div className="space-y-6">
          {filteredBookings.length === 0 ?
          <div className="text-center py-12 bg-[#1A0232] rounded-xl border border-white/10">
              <CalendarIcon className="w-12 h-12 text-[#94A3B8]/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-1 font-heading">
                No bookings found
              </h3>
              <p className="text-[#94A3B8]">
                You don't have any{' '}
                {activeTab !== 'All' ? activeTab.toLowerCase() : ''} bookings
                yet.
              </p>
              <Button
              variant="outline"
              className="mt-6"
              onClick={() => navigate('user-search')}>

                Find Parking
              </Button>
            </div> :

          filteredBookings.map((booking, i) =>
          <motion.div
            key={booking.id}
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            transition={{
              delay: i * 0.1
            }}>

                <Card
              className={`overflow-hidden ${booking.status === 'active' ? 'border-[#C9FF3F]/50 shadow-[0_0_20px_rgba(201,255,63,0.1)]' : ''}`}>

                  <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge
                        variant={getStatusBadgeVariant(booking.status)}
                        className="capitalize px-3 py-1">

                            {booking.status === 'active' &&
                        <span className="w-2 h-2 rounded-full bg-[#0B0114] mr-1 animate-pulse"></span>
                        }
                            {booking.status}
                          </Badge>
                          <span className="text-xs text-[#94A3B8] font-mono">
                            {booking.id}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white font-heading mt-2">
                          {booking.locationName}
                        </h3>
                        <p className="text-sm text-[#94A3B8] flex items-center mt-1">
                          <MapPinIcon className="w-3.5 h-3.5 mr-1 shrink-0" />
                          <span className="truncate">
                            {booking.locationAddress}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <p className="text-2xl font-bold text-white">
                          ₹{booking.totalCost}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-white/10 mb-4 bg-white/[0.02] rounded-lg px-4">
                      <div>
                        <p className="text-xs text-[#94A3B8] mb-1">Date</p>
                        <p className="text-sm font-medium text-white flex items-center">
                          <CalendarIcon className="w-3.5 h-3.5 mr-1 text-[#94A3B8]" />
                          {new Date(booking.startTime).toLocaleDateString(
                        undefined,
                        {
                          month: 'short',
                          day: 'numeric'
                        }
                      )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#94A3B8] mb-1">Time</p>
                        <p className="text-sm font-medium text-white flex items-center">
                          <ClockIcon className="w-3.5 h-3.5 mr-1 text-[#94A3B8]" />
                          {new Date(booking.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#94A3B8] mb-1">Slot</p>
                        <p className="text-sm font-bold text-[#FFC92C]">
                          {booking.slotLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#94A3B8] mb-1">Vehicle</p>
                        <p className="text-sm font-medium text-white">
                          {booking.vehicleNumber}
                        </p>
                      </div>
                    </div>

                    {/* Quick Action Card Area for Active/Upcoming */}
                    {(booking.status === 'active' ||
                booking.status === 'upcoming') &&
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                        <Button
                    variant="accent"
                    className="flex-1 py-4 text-lg"
                    icon={<QrCodeIcon className="w-5 h-5" />}
                    onClick={() => onViewQR(booking.id)}>

                          Show QR Pass
                        </Button>
                        <Button
                    variant="outline"
                    className="sm:w-auto px-6"
                    icon={<NavigationIcon className="w-4 h-4" />}>

                          Navigate
                        </Button>
                      </div>
                }

                    <div className="flex justify-between items-center mt-4">
                      {/* Emergency SOS for Active bookings */}
                      {booking.status === 'active' ?
                  <button className="flex items-center text-xs font-bold text-[#FF4D6A] hover:bg-[#FF4D6A]/10 px-3 py-1.5 rounded-lg transition-colors">
                          <AlertTriangleIcon className="w-4 h-4 mr-1" /> SOS /
                          Contact Operator
                        </button> :

                  <div></div>
                  }

                      <div className="flex space-x-3">
                        {booking.status === 'upcoming' &&
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#FF4D6A] hover:text-[#FF4D6A] hover:bg-[#FF4D6A]/10">

                            Cancel
                          </Button>
                    }
                        {booking.status === 'completed' &&
                    <Button variant="outline" size="sm">
                            Book Again
                          </Button>
                    }
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
          )
          }
        </div>
      </div>
    </div>);

}