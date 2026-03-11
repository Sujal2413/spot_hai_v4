import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  UserIcon,
  CarIcon,
  CreditCardIcon,
  ClockIcon,
  PlusIcon,
  StarIcon,
  SettingsIcon,
  LogOutIcon,
  ShieldCheckIcon,
  BikeIcon,
  TruckIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AppView, SavedVehicle } from '../../lib/types';
import { BackNavigation } from '../../components/BackNavigation';
interface ProfilePageProps {
  navigate: (view: AppView) => void;
}
const mockVehicles: SavedVehicle[] = [
{
  id: 'v1',
  plateNumber: 'KA-01-AB-1234',
  type: 'car',
  nickname: 'Daily Driver',
  isPrimary: true
},
{
  id: 'v2',
  plateNumber: 'MH-02-CD-5678',
  type: 'bike',
  nickname: 'Weekend Ride',
  isPrimary: false
}];

export function ProfilePage({ navigate }: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState('garage');
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col">
      <header className="bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <BackNavigation navigate={navigate} fallbackView="user-search" />
              <h1 className="text-xl font-bold text-white ml-4 font-heading">
                Identity Hub
              </h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<LogOutIcon className="w-4 h-4" />}
              onClick={() => navigate('landing')}>

              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Sidebar - Profile Summary */}
          <div className="md:col-span-1 space-y-6">
            <Card className="p-6 text-center">
              <div className="w-24 h-24 bg-gradient-to-tr from-[#FFC92C] to-[#C9FF3F] rounded-full mx-auto mb-4 p-1">
                <div className="w-full h-full bg-[#1A0232] rounded-full flex items-center justify-center">
                  <UserIcon className="w-10 h-10 text-white" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-white font-heading">
                Rahul Sharma
              </h2>
              <p className="text-sm text-[#94A3B8] mb-4">rahul@email.com</p>
              <div className="flex justify-center space-x-2 mb-6">
                <Badge variant="success">Pro Member</Badge>
                <div className="flex items-center bg-white/5 px-2 py-0.5 rounded-full text-xs text-[#FFC92C]">
                  <StarIcon className="w-3 h-3 mr-1 fill-current" /> 4.9
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-2xl font-bold text-white">23</p>
                  <p className="text-xs text-[#94A3B8]">Bookings</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">2</p>
                  <p className="text-xs text-[#94A3B8]">Vehicles</p>
                </div>
              </div>
            </Card>

            <nav className="space-y-2">
              {[
              {
                id: 'garage',
                name: 'My Garage',
                icon: <CarIcon className="w-5 h-5" />
              },
              {
                id: 'payment',
                name: 'Payment Vault',
                icon: <CreditCardIcon className="w-5 h-5" />
              },
              {
                id: 'history',
                name: 'Transaction History',
                icon: <ClockIcon className="w-5 h-5" />
              },
              {
                id: 'settings',
                name: 'Settings',
                icon: <SettingsIcon className="w-5 h-5" />
              }].
              map((tab) =>
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-[#FFC92C] text-[#0B0114]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'}`}>

                  <span
                  className={`mr-3 ${activeTab === tab.id ? 'text-[#0B0114]' : 'text-[#94A3B8]'}`}>

                    {tab.icon}
                  </span>
                  {tab.name}
                </button>
              )}
            </nav>
          </div>

          {/* Right Content Area */}
          <div className="md:col-span-2">
            <motion.div
              key={activeTab}
              initial={{
                opacity: 0,
                y: 10
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
              transition={{
                duration: 0.3
              }}>

              {activeTab === 'garage' &&
              <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-white font-heading">
                      My Garage
                    </h3>
                    <Button
                    variant="outline"
                    size="sm"
                    icon={<PlusIcon className="w-4 h-4" />}>

                      Add Vehicle
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {mockVehicles.map((vehicle) =>
                  <Card
                    key={vehicle.id}
                    className={`p-5 border-2 ${vehicle.isPrimary ? 'border-[#FFC92C]' : 'border-white/10'}`}>

                        <div className="flex justify-between items-start mb-4">
                          <div
                        className={`p-3 rounded-lg ${vehicle.isPrimary ? 'bg-[#FFC92C]/20 text-[#FFC92C]' : 'bg-white/5 text-[#94A3B8]'}`}>

                            {vehicle.type === 'car' ?
                        <CarIcon className="w-6 h-6" /> :
                        vehicle.type === 'bike' ?
                        <BikeIcon className="w-6 h-6" /> :

                        <TruckIcon className="w-6 h-6" />
                        }
                          </div>
                          {vehicle.isPrimary &&
                      <Badge variant="warning">Primary</Badge>
                      }
                        </div>
                        <h4 className="text-lg font-bold text-white mb-1">
                          {vehicle.nickname}
                        </h4>
                        <p className="text-sm font-mono text-[#94A3B8] bg-[#0B0114] inline-block px-2 py-1 rounded border border-white/10">
                          {vehicle.plateNumber}
                        </p>

                        <div className="mt-4 flex space-x-2">
                          {!vehicle.isPrimary &&
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1">

                              Set Primary
                            </Button>
                      }
                          <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#FF4D6A] hover:text-[#FF4D6A] hover:bg-[#FF4D6A]/10">

                            Remove
                          </Button>
                        </div>
                      </Card>
                  )}
                  </div>
                </div>
              }

              {activeTab === 'payment' &&
              <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-white font-heading">
                      Payment Vault
                    </h3>
                    <Button
                    variant="outline"
                    size="sm"
                    icon={<PlusIcon className="w-4 h-4" />}>

                      Add Method
                    </Button>
                  </div>

                  <Card className="p-6 bg-gradient-to-r from-[#1A0232] to-[#0B0114] border-[#C9FF3F]/30">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center text-[#C9FF3F]">
                        <ShieldCheckIcon className="w-5 h-5 mr-2" />
                        <span className="text-sm font-medium">
                          PCI Compliant Storage
                        </span>
                      </div>
                      <span className="text-2xl font-bold italic text-white/50">
                        VISA
                      </span>
                    </div>
                    <p className="text-xl font-mono text-white tracking-widest mb-2">
                      •••• •••• •••• 4242
                    </p>
                    <div className="flex justify-between text-sm text-[#94A3B8]">
                      <span>Expires 12/28</span>
                      <Badge variant="success">Default</Badge>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mr-4">
                          <span className="text-blue-400 font-bold">UPI</span>
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            rahul@okicici
                          </p>
                          <p className="text-xs text-[#94A3B8]">Google Pay</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        Remove
                      </Button>
                    </div>
                  </Card>
                </div>
              }

              {activeTab === 'history' &&
              <div className="space-y-6">
                  <h3 className="text-2xl font-bold text-white font-heading">
                    Transaction History
                  </h3>
                  <div className="flex space-x-2 mb-4">
                    <Badge variant="warning">All</Badge>
                    <Badge variant="neutral">Completed</Badge>
                    <Badge variant="neutral">Refunded</Badge>
                  </div>

                  <div className="space-y-3">
                    {[1, 2, 3].map((i) =>
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">

                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-[#FFC92C]/10 rounded-full flex items-center justify-center mr-4">
                            <CarIcon className="w-5 h-5 text-[#FFC92C]" />
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              Central Mall Parking
                            </p>
                            <p className="text-xs text-[#94A3B8]">
                              Mar {10 - i}, 2026 • 4 Hours
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-white">-₹160</p>
                          <p className="text-xs text-[#C9FF3F]">Success</p>
                        </div>
                      </div>
                  )}
                  </div>
                  <Button variant="outline" fullWidth>
                    Load More
                  </Button>
                </div>
              }
            </motion.div>
          </div>
        </div>
      </div>
    </div>);

}