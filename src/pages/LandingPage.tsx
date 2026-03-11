import React, { Children } from 'react';
import { motion } from 'framer-motion';
import {
  CarIcon,
  SearchIcon,
  CalendarCheckIcon,
  MapPinIcon,
  BarChart3Icon,
  QrCodeIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  CircleDollarSignIcon,
  ArrowRightIcon } from
'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { AppView } from '../lib/types';
interface LandingPageProps {
  navigate: (view: AppView) => void;
}
export function LandingPage({ navigate }: LandingPageProps) {
  const fadeIn = {
    initial: {
      opacity: 0,
      y: 20
    },
    animate: {
      opacity: 1,
      y: 0
    },
    transition: {
      duration: 0.6
    }
  };
  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  return (
    <div className="min-h-screen bg-[#0B0114] font-sans text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0B0114]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div
              className="flex items-center cursor-pointer group"
              onClick={() => navigate('landing')}>

              <div className="bg-[#FFC92C] p-2 rounded-lg mr-2 group-hover:bg-[#FFD54F] transition-colors">
                <CarIcon className="w-6 h-6 text-[#0B0114]" />
              </div>
              <span className="text-xl font-bold text-white font-heading tracking-wide">
                SpotHai
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a
                href="#how-it-works"
                className="text-[#94A3B8] hover:text-[#FFC92C] font-medium transition-colors">

                How it Works
              </a>
              <a
                href="#for-operators"
                className="text-[#94A3B8] hover:text-[#FFC92C] font-medium transition-colors">

                For Operators
              </a>
              <a
                href="#features"
                className="text-[#94A3B8] hover:text-[#FFC92C] font-medium transition-colors">

                Features
              </a>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => navigate('admin-dashboard')}
                className="hidden sm:flex">

                Admin Login
              </Button>
              <Button variant="primary" onClick={() => navigate('user-login')}>
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0114] to-[#1A0232] z-0" />
        <div className="absolute inset-0 bg-isometric-grid opacity-30 z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="initial"
              animate="animate"
              variants={fadeIn}
              className="max-w-2xl">

              <h1 className="font-heading text-6xl md:text-7xl font-bold text-white tracking-tight leading-tight mb-6">
                Find Parking. <br />
                <span className="text-[#FFC92C]">Reserve Instantly.</span>
              </h1>
              <p className="text-xl text-[#94A3B8] mb-8 leading-relaxed">
                Stop circling the block. SpotHai gives you real-time
                availability and instant reservations for premium parking spots
                across the city.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={() => navigate('user-search')}
                  icon={<SearchIcon className="w-5 h-5" />}>

                  Find Parking
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('operator-register')}>

                  Register Your Parking
                </Button>
              </div>
            </motion.div>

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
                duration: 0.8,
                delay: 0.2
              }}
              className="relative hidden lg:block">

              <div className="absolute inset-0 bg-gradient-to-tr from-[#1A0232]/50 to-[#FFC92C]/20 rounded-full blur-3xl" />
              <div className="relative bg-[#1A0232] p-4 rounded-2xl shadow-2xl border border-white/10 transform rotate-2">
                <img
                  src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&q=80"
                  alt="Modern parking facility"
                  className="rounded-xl object-cover h-[400px] w-full opacity-90" />

                <div className="absolute -bottom-6 -left-6 bg-[#1A0232] p-4 rounded-xl shadow-2xl border border-white/10 flex items-center space-x-4">
                  <div className="bg-[#C9FF3F]/20 p-3 rounded-full">
                    <MapPinIcon className="w-6 h-6 text-[#C9FF3F]" />
                  </div>
                  <div>
                    <p className="text-sm text-[#94A3B8] font-medium">
                      Available Now
                    </p>
                    <p className="text-lg font-bold text-white">
                      34 Spots near you
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-24 bg-[#0B0114] relative border-t border-white/5">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl font-bold text-white mb-4">
              How SpotHai Works
            </h2>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              Three simple steps to a stress-free parking experience.
            </p>
          </div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{
              once: true
            }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">

            <div className="hidden md:block absolute top-1/2 left-1/6 right-1/6 h-0.5 bg-white/10 -translate-y-1/2 z-0" />

            {[
            {
              icon: <SearchIcon className="w-8 h-8" />,
              title: 'Search',
              desc: 'Find available parking spots near your destination in real-time.'
            },
            {
              icon: <CalendarCheckIcon className="w-8 h-8" />,
              title: 'Reserve',
              desc: 'Book your spot instantly and pay securely through the app.'
            },
            {
              icon: <CarIcon className="w-8 h-8" />,
              title: 'Park',
              desc: 'Scan your QR code at the entrance and park in your reserved spot.'
            }].
            map((step, i) =>
            <motion.div
              key={i}
              variants={fadeIn}
              className="relative z-10 flex flex-col items-center text-center">

                <div className="w-20 h-20 bg-[#1A0232] rounded-full shadow-lg border border-white/10 flex items-center justify-center mb-6 relative">
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#FFC92C] text-[#0B0114] rounded-full flex items-center justify-center font-bold border-4 border-[#0B0114]">
                    {i + 1}
                  </div>
                  <div className="text-[#FFC92C]">{step.icon}</div>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-[#94A3B8]">{step.desc}</p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* For Operators */}
      <section
        id="for-operators"
        className="py-24 bg-[#1A0232] text-white overflow-hidden border-y border-white/5">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{
                opacity: 0,
                x: -30
              }}
              whileInView={{
                opacity: 1,
                x: 0
              }}
              viewport={{
                once: true
              }}
              transition={{
                duration: 0.6
              }}>

              <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 text-white">
                Transform Your Empty Space into Revenue
              </h2>
              <p className="text-[#94A3B8] text-lg mb-8 leading-relaxed">
                Join hundreds of parking operators who use SpotHai to maximize
                occupancy, streamline operations, and increase revenue.
              </p>

              <ul className="space-y-4 mb-10">
                {[
                'Digital layout builder for your parking facility',
                'Real-time analytics and revenue tracking',
                'Automated QR-based entry and exit system',
                'Dynamic pricing based on demand'].
                map((benefit, i) =>
                <li key={i} className="flex items-start">
                    <ShieldCheckIcon className="w-6 h-6 text-[#FFC92C] mr-3 shrink-0" />
                    <span className="text-[#94A3B8]">{benefit}</span>
                  </li>
                )}
              </ul>

              <Button
                size="lg"
                variant="primary"
                onClick={() => navigate('operator-register')}
                icon={<ArrowRightIcon className="w-5 h-5" />}>

                Become an Operator
              </Button>
            </motion.div>

            <motion.div
              initial={{
                opacity: 0,
                x: 30
              }}
              whileInView={{
                opacity: 1,
                x: 0
              }}
              viewport={{
                once: true
              }}
              transition={{
                duration: 0.6
              }}
              className="relative">

              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h4 className="font-semibold text-white">
                      Operator Dashboard
                    </h4>
                    <p className="text-[#94A3B8] text-sm">Live Overview</p>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <p className="text-[#94A3B8] text-sm mb-1">
                      Today's Revenue
                    </p>
                    <p className="text-2xl font-bold text-white">₹12,450</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <p className="text-[#94A3B8] text-sm mb-1">Occupancy</p>
                    <p className="text-2xl font-bold text-white">84%</p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4 border border-white/5 h-32 flex items-end space-x-2">
                  {[40, 60, 45, 80, 65, 90, 75].map((h, i) =>
                  <div
                    key={i}
                    className="flex-1 bg-white/5 rounded-t-sm relative group">

                      <div
                      className="absolute bottom-0 w-full bg-[#FFC92C] rounded-t-sm transition-all duration-500"
                      style={{
                        height: `${h}%`
                      }} />

                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-[#0B0114]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              A comprehensive platform designed for both drivers and parking
              operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
            {
              icon: <SmartphoneIcon className="w-6 h-6" />,
              title: 'Mobile Booking',
              desc: 'Book and manage your parking reservations directly from your smartphone.'
            },
            {
              icon: <LayoutDashboardIcon className="w-6 h-6" />,
              title: 'Layout Builder',
              desc: 'Operators can easily map out their parking facility with our drag-and-drop tool.'
            },
            {
              icon: <BarChart3Icon className="w-6 h-6" />,
              title: 'Analytics Dashboard',
              desc: 'Comprehensive insights into occupancy rates, revenue, and user behavior.'
            },
            {
              icon: <QrCodeIcon className="w-6 h-6" />,
              title: 'QR Entry System',
              desc: 'Contactless entry and exit using secure, dynamically generated QR codes.'
            },
            {
              icon: <CircleDollarSignIcon className="w-6 h-6" />,
              title: 'Smart Pricing',
              desc: 'Dynamic pricing algorithms to maximize revenue during peak hours.'
            },
            {
              icon: <ShieldCheckIcon className="w-6 h-6" />,
              title: 'Secure Platform',
              desc: 'Enterprise-grade security for user data and payment processing.'
            }].
            map((feature, i) =>
            <Card key={i} hover className="p-6">
                <div className="w-12 h-12 bg-[#FFC92C]/10 text-[#FFC92C] rounded-lg flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-[#94A3B8]">{feature.desc}</p>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0114] text-white py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center mb-4">
                <div className="bg-[#FFC92C] p-1.5 rounded-lg mr-2">
                  <CarIcon className="w-5 h-5 text-[#0B0114]" />
                </div>
                <span className="text-xl font-bold text-white font-heading tracking-wide">
                  SpotHai
                </span>
              </div>
              <p className="text-sm text-[#94A3B8] mb-4">
                Making urban parking smart, seamless, and stress-free.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">For Users</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Find Parking
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    How it Works
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">For Operators</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Partner with Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Operator Dashboard
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Case Studies
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Resources
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-[#94A3B8] hover:text-[#FFC92C] transition-colors">

                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-[#94A3B8]/50">
              © 2026 SpotHai Technologies. All rights reserved.
            </p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFC92C]/20 text-[#94A3B8] hover:text-[#FFC92C] cursor-pointer transition-colors">
                <span className="text-xs">X</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFC92C]/20 text-[#94A3B8] hover:text-[#FFC92C] cursor-pointer transition-colors">
                <span className="text-xs">in</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFC92C]/20 text-[#94A3B8] hover:text-[#FFC92C] cursor-pointer transition-colors">
                <span className="text-xs">ig</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>);

}