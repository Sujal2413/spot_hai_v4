import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3Icon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersIcon,
  XCircleIcon,
  MapIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { AppView } from '../../lib/types';
import { bookings, operators, platformStats, users } from '../../lib/mockData';
interface AdminDashboardPageProps {
  navigate: (view: AppView) => void;
}
export function AdminDashboardPage({ navigate }: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOperator, setExpandedOperator] = useState<string | null>(null);
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
              {
                title: 'Total Users',
                value: platformStats.totalUsers.toLocaleString(),
                icon: <UsersIcon className="w-5 h-5 text-[#FFC92C]" />,
                badge: `+${platformStats.monthlyGrowth}%`
              },
              {
                title: 'Total Operators',
                value: platformStats.totalOperators,
                icon: <BuildingIcon className="w-5 h-5 text-[#C9FF3F]" />,
                badge: '+2 this week'
              },
              {
                title: 'Total Bookings',
                value: platformStats.totalBookings.toLocaleString(),
                icon: <CalendarIcon className="w-5 h-5 text-[#60A5FA]" />,
                badge: 'Live'
              },
              {
                title: 'Total Revenue',
                value: `₹${(platformStats.totalRevenue / 100000).toFixed(1)}L`,
                icon: <BarChart3Icon className="w-5 h-5 text-purple-400" />,
                badge: '+15%'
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

                  <Card className="p-5 hover:scale-105 transition-transform bg-gradient-to-br from-[#1A0232] to-[#0B0114]">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/5 rounded-lg">
                        {metric.icon}
                      </div>
                      <Badge variant="success">{metric.badge}</Badge>
                    </div>
                    <p className="text-sm text-[#94A3B8] mb-1">
                      {metric.title}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {metric.value}
                    </p>
                  </Card>
                </motion.div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-white mb-6 font-heading">
                  Recent Activity
                </h3>
                <div className="space-y-6">
                  {[
                  {
                    text: 'New operator "CityPark Solutions" applied',
                    time: '10 mins ago',
                    icon: <BuildingIcon className="w-4 h-4 text-[#60A5FA]" />,
                    bg: 'bg-[#60A5FA]/10'
                  },
                  {
                    text: 'Booking surge detected at Central Mall',
                    time: '1 hour ago',
                    icon:
                    <BarChart3Icon className="w-4 h-4 text-[#FFC92C]" />,

                    bg: 'bg-[#FFC92C]/10'
                  },
                  {
                    text: 'User reported issue with QR scanner',
                    time: '2 hours ago',
                    icon:
                    <ShieldCheckIcon className="w-4 h-4 text-[#FF4D6A]" />,

                    bg: 'bg-[#FF4D6A]/10'
                  }].
                  map((activity, i) =>
                  <motion.div
                    key={i}
                    initial={{
                      opacity: 0,
                      x: -20
                    }}
                    animate={{
                      opacity: 1,
                      x: 0
                    }}
                    transition={{
                      delay: i * 0.1
                    }}
                    className="flex">

                      <div
                      className={`w-8 h-8 rounded-full ${activity.bg} flex items-center justify-center shrink-0 mr-4`}>

                        {activity.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {activity.text}
                        </p>
                        <p className="text-xs text-[#94A3B8] mt-1">
                          {activity.time}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white font-heading">
                    Pending Approvals
                  </h3>
                  <Badge variant="warning">
                    {operators.filter((o) => o.status === 'pending').length}{' '}
                    Pending
                  </Badge>
                </div>
                <div className="space-y-4">
                  {operators.
                  filter((o) => o.status === 'pending').
                  map((op, i) =>
                  <motion.div
                    key={op.id}
                    initial={{
                      opacity: 0,
                      scale: 0.95
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1
                    }}
                    transition={{
                      delay: i * 0.1
                    }}
                    className="flex items-center justify-between p-4 border border-white/10 rounded-lg hover:bg-white/5">

                        <div>
                          <p className="font-bold text-white">
                            {op.companyName}
                          </p>
                          <p className="text-sm text-[#94A3B8]">
                            {op.name} • Applied{' '}
                            {new Date(op.appliedDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('verification')}>

                          Review
                        </Button>
                      </motion.div>
                  )}
                </div>
              </Card>
            </div>
          </motion.div>);

      case 'verification':
        return (
          <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            className="space-y-6">

            <Card className="overflow-hidden">
              <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="text-lg font-bold text-white font-heading">
                  Operator Verification
                </h3>
                <div className="flex space-x-2">
                  <Badge variant="warning">
                    Pending (
                    {operators.filter((o) => o.status === 'pending').length})
                  </Badge>
                </div>
              </div>

              <div className="divide-y divide-white/10">
                {operators.
                filter((o) => o.status === 'pending').
                map((op) =>
                <div
                  key={op.id}
                  className="p-6 transition-colors hover:bg-white/[0.02]">

                      <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6">
                        <div>
                          <h4 className="text-xl font-bold text-white font-heading">
                            {op.companyName}
                          </h4>
                          <p className="text-[#94A3B8] mb-2">
                            Applicant: {op.name} • {op.email} • {op.phone}
                          </p>
                          <Badge variant="neutral">
                            Applied:{' '}
                            {new Date(op.appliedDate).toLocaleDateString()}
                          </Badge>
                        </div>
                        <div className="mt-4 md:mt-0 flex space-x-3">
                          <Button
                        variant="outline"
                        className="text-[#FF4D6A] border-[#FF4D6A]/20 hover:bg-[#FF4D6A]/10"
                        icon={<XCircleIcon className="w-4 h-4" />}>

                            Reject
                          </Button>
                          <Button
                        variant="accent"
                        icon={<CheckCircleIcon className="w-4 h-4" />}>

                            Approve
                          </Button>
                          <Button
                        variant="ghost"
                        onClick={() =>
                        setExpandedOperator(
                          expandedOperator === op.id ? null : op.id
                        )
                        }>

                            {expandedOperator === op.id ?
                        'Hide Details' :
                        'View Details'}
                          </Button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {expandedOperator === op.id &&
                    <motion.div
                      initial={{
                        height: 0,
                        opacity: 0
                      }}
                      animate={{
                        height: 'auto',
                        opacity: 1
                      }}
                      exit={{
                        height: 0,
                        opacity: 0
                      }}
                      className="overflow-hidden">

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/10 mt-4">
                              {/* Documents */}
                              <div className="bg-white/5 rounded-xl p-5 border border-white/10">
                                <h5 className="text-sm font-bold text-white mb-4 flex items-center">
                                  <FileTextIcon className="w-4 h-4 mr-2 text-[#FFC92C]" />{' '}
                                  Submitted Documents
                                </h5>
                                <div className="space-y-3">
                                  {op.documents.map((doc, i) =>
                            <div
                              key={i}
                              className="flex items-center justify-between p-3 bg-[#1A0232] border border-white/10 rounded-lg hover:border-[#FFC92C] cursor-pointer transition-colors">

                                      <span className="text-sm font-medium text-[#94A3B8] truncate">
                                        {doc}
                                      </span>
                                      <Button variant="ghost" size="sm">
                                        View
                                      </Button>
                                    </div>
                            )}
                                </div>
                              </div>

                              {/* Layout Preview */}
                              <div className="bg-white/5 rounded-xl p-5 border border-white/10">
                                <h5 className="text-sm font-bold text-white mb-4 flex items-center">
                                  <MapIcon className="w-4 h-4 mr-2 text-[#C9FF3F]" />{' '}
                                  Layout Preview
                                </h5>
                                <div className="aspect-video bg-[#0B0114] rounded-lg border border-white/10 relative overflow-hidden flex items-center justify-center">
                                  {/* Mock layout thumbnail */}
                                  <div
                              className="absolute inset-0 opacity-20"
                              style={{
                                backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
                                backgroundSize: `10px 10px`
                              }} />

                                  <div className="w-3/4 h-1/2 border border-[#FFC92C]/50 bg-[#FFC92C]/10 rounded flex items-center justify-center">
                                    <span className="text-[#FFC92C] text-xs font-bold">
                                      Parking Grid Preview
                                    </span>
                                  </div>
                                </div>
                                <div className="mt-3 flex justify-between text-xs text-[#94A3B8]">
                                  <span>Proposed Capacity: 150 Slots</span>
                                  <span>1 Floor</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                    }
                      </AnimatePresence>
                    </div>
                )}
              </div>
            </Card>
          </motion.div>);

      default:
        return (
          <div className="text-[#94A3B8] p-8 text-center">Select a tab</div>);

    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#1A0232] text-white shrink-0 flex flex-col border-r border-white/10">
        <div className="h-16 flex items-center px-6 border-b border-white/10 shrink-0">
          <div className="bg-[#FFC92C] p-1.5 rounded-lg mr-2">
            <ShieldCheckIcon className="w-5 h-5 text-[#0B0114]" />
          </div>
          <span className="text-xl font-bold text-white font-heading">
            SpotHai
          </span>
          <span className="ml-2 text-[10px] font-bold bg-white/10 text-[#94A3B8] px-2 py-0.5 rounded uppercase tracking-wider">
            Admin
          </span>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {[
            {
              id: 'overview',
              name: 'Overview',
              icon: <LayoutDashboardIcon className="w-5 h-5" />
            },
            {
              id: 'verification',
              name: 'Verification',
              icon: <ShieldCheckIcon className="w-5 h-5" />
            },
            {
              id: 'users',
              name: 'Users',
              icon: <UsersIcon className="w-5 h-5" />
            },
            {
              id: 'bookings',
              name: 'Bookings',
              icon: <CalendarIcon className="w-5 h-5" />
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

            <LogOutIcon className="w-5 h-5 mr-3" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-[#1A0232] border-b border-white/10 flex items-center justify-between px-6 shrink-0">
          <h1 className="text-xl font-bold text-white capitalize font-heading">
            {activeTab.replace('-', ' ')}
          </h1>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-[#94A3B8]">A</span>
            </div>
            <span className="text-sm font-medium text-white hidden sm:block">
              Super Admin
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="max-w-6xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>);

}