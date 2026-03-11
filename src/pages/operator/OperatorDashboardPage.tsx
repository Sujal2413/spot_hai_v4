import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell } from
'recharts';
import {
  BarChart3Icon,
  BikeIcon,
  CarIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  LogInIcon,
  LogOutIcon,
  QrCodeIcon,
  CheckCircleIcon,
  XCircleIcon,
  MapIcon,
  ClockIcon,
  SearchIcon,
  TruckIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { AppView, GroundVehicle } from '../../lib/types';
import { bookings, revenueData } from '../../lib/mockData';
interface OperatorDashboardPageProps {
  navigate: (view: AppView) => void;
}
const peakHoursData = [
{
  hour: '6AM',
  count: 10
},
{
  hour: '9AM',
  count: 45
},
{
  hour: '12PM',
  count: 80
},
{
  hour: '3PM',
  count: 65
},
{
  hour: '6PM',
  count: 90
},
{
  hour: '9PM',
  count: 30
}];

const vehicleDistData = [
{
  name: 'Car',
  value: 65,
  color: '#FFC92C'
},
{
  name: 'Bike',
  value: 20,
  color: '#C9FF3F'
},
{
  name: 'SUV',
  value: 15,
  color: '#60A5FA'
}];

// Mock data for Ground View
const initialGroundVehicles: GroundVehicle[] = [
{
  id: 'gv1',
  vehicleNumber: 'KA-01-AB-1234',
  slotLabel: 'F1-C001',
  entryTime: new Date(Date.now() - 3600000).toISOString(),
  vehicleType: 'car',
  driverName: 'Rahul Sharma',
  isWalkIn: false
},
{
  id: 'gv2',
  vehicleNumber: 'MH-02-CD-5678',
  slotLabel: 'F1-B002',
  entryTime: new Date(Date.now() - 7200000).toISOString(),
  vehicleType: 'bike',
  driverName: 'Walk-in',
  isWalkIn: true
},
{
  id: 'gv3',
  vehicleNumber: 'DL-03-EF-9012',
  slotLabel: 'F2-S005',
  entryTime: new Date(Date.now() - 1800000).toISOString(),
  vehicleType: 'suv',
  driverName: 'Amit Kumar',
  isWalkIn: false
}];

export function OperatorDashboardPage({
  navigate
}: OperatorDashboardPageProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [qrCode, setQrCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  // Walk-in state
  const [walkInDuration, setWalkInDuration] = useState(1);
  const [walkInType, setWalkInType] = useState('car');
  const baseRate = 40; // ₹40/hr for car
  const rateMultiplier =
  walkInType === 'bike' ? 0.5 : walkInType === 'suv' ? 1.5 : 1;
  const liveCost = walkInDuration * baseRate * rateMultiplier;
  // Ground view state
  const [groundVehicles, setGroundVehicles] = useState(initialGroundVehicles);
  const handleVerifyQR = () => {
    const found = bookings.find((b) => b.qrCode === qrCode || b.id === qrCode);
    if (found) {
      setVerifyResult({
        success: true,
        booking: found
      });
    } else {
      setVerifyResult({
        success: false,
        message: 'Invalid or expired QR code'
      });
    }
  };
  const handleCheckout = (id: string) => {
    setGroundVehicles(groundVehicles.filter((v) => v.id !== id));
    // In a real app, this would trigger the "Transitioning" buffer state
  };
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            className="space-y-6">

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
              {
                title: 'Total Slots',
                value: '350',
                icon: <CarIcon className="w-5 h-5 text-[#FFC92C]" />,
                border: 'border-l-[#FFC92C]'
              },
              {
                title: 'Available',
                value: '124',
                icon: <CheckCircleIcon className="w-5 h-5 text-[#C9FF3F]" />,
                border: 'border-l-[#C9FF3F]'
              },
              {
                title: 'Occupied',
                value: '226',
                icon: <CarIcon className="w-5 h-5 text-[#FF4D6A]" />,
                border: 'border-l-[#FF4D6A]'
              },
              {
                title: "Today's Revenue",
                value: '₹12,450',
                icon: <CreditCardIcon className="w-5 h-5 text-[#FFC92C]" />,
                border: 'border-l-[#FFC92C]',
                badge: '+12%'
              }].
              map((metric, i) =>
              <motion.div
                key={i}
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
                  className={`p-5 border-l-4 ${metric.border} hover:scale-105 transition-transform bg-gradient-to-br from-[#1A0232] to-[#0B0114]`}>

                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm text-[#94A3B8] mb-1">
                          {metric.title}
                        </p>
                        <div className="flex items-center space-x-2">
                          <p className="text-2xl font-bold text-white">
                            {metric.value}
                          </p>
                          {metric.badge &&
                        <Badge
                          variant="success"
                          className="text-[10px] px-1.5 py-0">

                              {metric.badge}
                            </Badge>
                        }
                        </div>
                      </div>
                      <div className="p-2 bg-white/5 rounded-lg">
                        {metric.icon}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="p-6 lg:col-span-2">
                <h3 className="text-lg font-bold text-white mb-6 font-heading">
                  Weekly Revenue
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient
                          id="colorRevenue"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1">

                          <stop
                            offset="5%"
                            stopColor="#FFC92C"
                            stopOpacity={0.3} />

                          <stop
                            offset="95%"
                            stopColor="#FFC92C"
                            stopOpacity={0} />

                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="date"
                        stroke="#94A3B8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false} />

                      <YAxis
                        stroke="#94A3B8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => `₹${val}`} />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1A0232',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '8px'
                        }}
                        itemStyle={{
                          color: '#FFC92C'
                        }} />

                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#FFC92C"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorRevenue)" />

                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-bold text-white mb-6 font-heading">
                  Vehicle Mix
                </h3>
                <div className="h-64 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={vehicleDistData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value">

                        {vehicleDistData.map((entry, index) =>
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          stroke="transparent" />

                        )}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1A0232',
                          borderColor: 'rgba(255,255,255,0.1)'
                        }} />

                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-white">350</span>
                    <span className="text-xs text-[#94A3B8]">Total</span>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>);

      case 'ground-view':
        return (
          <motion.div
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            className="space-y-6">

            <Card className="overflow-hidden">
              <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white/5">
                <div>
                  <h3 className="text-lg font-bold text-white font-heading flex items-center">
                    <MapIcon className="w-5 h-5 mr-2 text-[#C9FF3F]" /> Live
                    Ground View
                  </h3>
                  <p className="text-sm text-[#94A3B8]">
                    Vehicles currently inside the facility
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Badge variant="warning">
                    {groundVehicles.length} Vehicles Inside
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<SearchIcon className="w-4 h-4" />}>

                    Search Plates
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#94A3B8] bg-[#1A0232] uppercase border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4">Vehicle</th>
                      <th className="px-6 py-4">Slot</th>
                      <th className="px-6 py-4">Driver / Type</th>
                      <th className="px-6 py-4">Entry Time</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {groundVehicles.map((v) =>
                      <motion.tr
                        key={v.id}
                        initial={{
                          opacity: 0,
                          height: 0
                        }}
                        animate={{
                          opacity: 1,
                          height: 'auto'
                        }}
                        exit={{
                          opacity: 0,
                          x: -50
                        }}
                        className="bg-transparent border-b border-white/5 hover:bg-white/5">

                          <td className="px-6 py-4">
                            <span className="font-mono font-bold text-white bg-[#0B0114] px-2 py-1 rounded border border-white/10">
                              {v.vehicleNumber}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-[#FFC92C]">
                            {v.slotLabel}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-white">{v.driverName}</p>
                            <div className="flex items-center mt-1 space-x-2">
                              <Badge
                              variant={v.isWalkIn ? 'neutral' : 'info'}
                              className="text-[10px]">

                                {v.isWalkIn ? 'Walk-in' : 'App Booking'}
                              </Badge>
                              <span className="text-xs text-[#94A3B8] uppercase">
                                {v.vehicleType}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[#94A3B8] flex items-center">
                            <ClockIcon className="w-3.5 h-3.5 mr-1" />
                            {new Date(v.entryTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button
                            variant="accent"
                            size="sm"
                            onClick={() => handleCheckout(v.id)}>

                              Check-out
                            </Button>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                    {groundVehicles.length === 0 &&
                    <tr>
                        <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-[#94A3B8]">

                          Facility is currently empty.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>);

      case 'walk-in':
        return (
          <motion.div
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            className="max-w-2xl mx-auto">

            <Card className="p-8">
              <div className="flex items-center mb-6 border-b border-white/10 pb-4">
                <div className="w-12 h-12 bg-[#FFC92C]/10 rounded-lg flex items-center justify-center mr-4">
                  <LogInIcon className="w-6 h-6 text-[#FFC92C]" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white font-heading">
                    Manual Entry Ledger
                  </h2>
                  <p className="text-[#94A3B8] text-sm">
                    Quick-input for on-site attendants
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <Input
                  label="License Plate Number"
                  placeholder="e.g. MH-01-AB-1234"
                  className="font-mono text-lg" />


                <div className="grid grid-cols-3 gap-3">
                  {['bike', 'car', 'suv'].map((type) =>
                  <button
                    key={type}
                    onClick={() => setWalkInType(type)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center capitalize transition-all ${walkInType === type ? 'border-[#FFC92C] bg-[#FFC92C]/10 text-[#FFC92C]' : 'border-white/10 text-[#94A3B8] hover:bg-white/5'}`}>

                      {type === 'car' ?
                    <CarIcon className="w-6 h-6 mb-2" /> :
                    type === 'bike' ?
                    <BikeIcon className="w-6 h-6 mb-2" /> :

                    <TruckIcon className="w-6 h-6 mb-2" />
                    }
                      <span className="text-sm font-bold">{type}</span>
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2 flex justify-between">
                    <span>Expected Duration</span>
                    <span className="text-white">
                      {walkInDuration} Hour{walkInDuration > 1 ? 's' : ''}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="24"
                    value={walkInDuration}
                    onChange={(e) => setWalkInDuration(Number(e.target.value))}
                    className="w-full accent-[#FFC92C]" />

                </div>

                {/* Live Cost Estimator */}
                <div className="bg-gradient-to-r from-[#1A0232] to-[#0B0114] p-4 rounded-xl border border-[#C9FF3F]/30 flex justify-between items-center">
                  <div>
                    <p className="text-sm text-[#94A3B8]">
                      Estimated Total Due
                    </p>
                    <p className="text-xs text-[#C9FF3F]">
                      Based on ₹{baseRate * rateMultiplier}/hr rate
                    </p>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    ₹{liveCost}
                  </div>
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  icon={<LogInIcon className="w-5 h-5" />}>

                  Generate Entry Ticket & Open Gate
                </Button>
              </div>
            </Card>
          </motion.div>);

      case 'qr-verify':
        return (
          <motion.div
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            className="max-w-3xl mx-auto">

            <Card className="p-8">
              <div className="text-center mb-8">
                <div className="w-24 h-24 border-2 border-dashed border-[#FFC92C] rounded-2xl flex items-center justify-center mx-auto mb-6 relative overflow-hidden">
                  <motion.div
                    animate={{
                      y: ['-100%', '100%']
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2,
                      ease: 'linear'
                    }}
                    className="absolute inset-0 border-b-2 border-[#FFC92C] shadow-[0_0_15px_#FFC92C] opacity-50" />

                  <QrCodeIcon className="w-10 h-10 text-[#FFC92C]" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 font-heading">
                  Scan Entry Pass
                </h2>
                <p className="text-[#94A3B8]">
                  Use scanner or enter Booking ID manually
                </p>
              </div>

              <div className="flex space-x-3 mb-8 max-w-md mx-auto">
                <Input
                  label="Booking ID"
                  value={qrCode}
                  onChange={setQrCode}
                  className="flex-1"
                  placeholder="e.g. BK-001" />

                <Button
                  variant="primary"
                  onClick={handleVerifyQR}
                  className="mt-1">

                  Verify
                </Button>
              </div>

              <AnimatePresence mode="wait">
                {verifyResult &&
                <motion.div
                  key={verifyResult.success ? 'success' : 'error'}
                  initial={{
                    opacity: 0,
                    scale: 0.95
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.95
                  }}
                  className={`p-6 rounded-2xl border ${verifyResult.success ? 'bg-[#C9FF3F]/5 border-[#C9FF3F]/20' : 'bg-[#FF4D6A]/5 border-[#FF4D6A]/20'}`}>

                    {verifyResult.success ?
                  <div className="flex flex-col items-center text-center">
                        <motion.div
                      initial={{
                        scale: 0
                      }}
                      animate={{
                        scale: 1
                      }}
                      className="mb-4">

                          <CheckCircleIcon className="w-16 h-16 text-[#C9FF3F]" />
                        </motion.div>
                        <h3 className="text-3xl font-bold text-white mb-2">
                          {verifyResult.booking.userName}
                        </h3>
                        <Badge
                      variant="success"
                      className="mb-6 text-sm px-3 py-1">

                          Valid Pass
                        </Badge>

                        <div className="grid grid-cols-2 gap-6 w-full max-w-md bg-[#0B0114]/50 p-6 rounded-xl mb-8">
                          <div>
                            <p className="text-[#94A3B8] text-sm mb-1">
                              Vehicle
                            </p>
                            <p className="font-bold text-white text-xl">
                              {verifyResult.booking.vehicleNumber}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#94A3B8] text-sm mb-1">
                              Assigned Slot
                            </p>
                            <p className="font-bold text-[#FFC92C] text-xl">
                              {verifyResult.booking.slotLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex space-x-4 w-full max-w-md">
                          <Button
                        variant="outline"
                        className="flex-1 border-[#FF4D6A] text-[#FF4D6A] hover:bg-[#FF4D6A]/10"
                        onClick={() => setVerifyResult(null)}>

                            Reject
                          </Button>
                          <Button
                        variant="accent"
                        className="flex-1"
                        onClick={() => setVerifyResult(null)}>

                            Approve Entry
                          </Button>
                        </div>
                      </div> :

                  <div className="flex flex-col items-center text-center py-8">
                        <motion.div
                      initial={{
                        scale: 0
                      }}
                      animate={{
                        scale: 1
                      }}
                      className="mb-4">

                          <XCircleIcon className="w-16 h-16 text-[#FF4D6A]" />
                        </motion.div>
                        <h3 className="text-2xl font-bold text-white mb-2">
                          Invalid Pass
                        </h3>
                        <p className="text-[#94A3B8] mb-6">
                          {verifyResult.message}
                        </p>
                        <Button
                      variant="outline"
                      onClick={() => setVerifyResult(null)}>

                          Try Again
                        </Button>
                      </div>
                  }
                  </motion.div>
                }
              </AnimatePresence>
            </Card>
          </motion.div>);

      default:
        return null;
    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#1A0232] border-r border-white/10 shrink-0 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/10 shrink-0">
          <div className="bg-[#FFC92C] p-1.5 rounded-lg mr-2">
            <CarIcon className="w-5 h-5 text-[#0B0114]" />
          </div>
          <span className="text-xl font-bold text-white font-heading">
            SpotHai
          </span>
          <span className="ml-2 text-xs font-medium bg-[#FFC92C]/20 text-[#FFC92C] px-2 py-0.5 rounded-full">
            Partner
          </span>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {[
            {
              id: 'dashboard',
              name: 'Dashboard',
              icon: <LayoutDashboardIcon className="w-5 h-5" />
            },
            {
              id: 'ground-view',
              name: 'Ground View',
              icon: <MapIcon className="w-5 h-5" />
            },
            {
              id: 'qr-verify',
              name: 'Verify QR',
              icon: <QrCodeIcon className="w-5 h-5" />
            },
            {
              id: 'walk-in',
              name: 'Walk-in Entry',
              icon: <LogInIcon className="w-5 h-5" />
            }].
            map((item) =>
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-[#FFC92C] text-[#0B0114]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'}`}>

                <span
                className={`mr-3 ${activeTab === item.id ? 'text-[#0B0114]' : 'text-[#94A3B8]'}`}>

                  {item.icon}
                </span>
                {item.name}
              </button>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 shrink-0">
          <button
            onClick={() => navigate('landing')}
            className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white transition-colors">

            <LogOutIcon className="w-5 h-5 mr-3 text-[#94A3B8]" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-[#1A0232] border-b border-white/10 flex items-center justify-between px-6 shrink-0">
          <h1 className="text-xl font-bold text-white capitalize font-heading">
            {activeTab.replace('-', ' ')}
          </h1>
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-right mr-2">
              <p className="text-sm font-bold text-white">ParkSafe Ltd.</p>
              <p className="text-xs text-[#94A3B8]">Central Mall Location</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#FFC92C] flex items-center justify-center text-[#0B0114] font-bold">
              P
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="max-w-6xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>);

}