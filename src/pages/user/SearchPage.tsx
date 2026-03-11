import React, { useEffect, useState, useRef, Component } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  SearchIcon,
  MapPinIcon,
  FilterIcon,
  StarIcon,
  NavigationIcon,
  UserIcon,
  CarIcon,
  BikeIcon,
  TruckIcon,
  ClockIcon,
  MapIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AppView } from '../../lib/types';
import { parkingLocations } from '../../lib/mockData';
// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});
interface SearchPageProps {
  navigate: (view: AppView) => void;
  onSelectLocation: (id: string) => void;
}
// Component to handle map center updates
function MapUpdater({ center }: {center: [number, number];}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}
export function SearchPage({ navigate, onSelectLocation }: SearchPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [vehicleType, setVehicleType] = useState<'car' | 'bike' | 'suv'>('car');
  const [timeForecast, setTimeForecast] = useState(0); // 0 = now, + hours
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
  12.9716, 77.5946]
  ); // Default Bangalore
  const listRefs = useRef<{
    [key: string]: HTMLDivElement | null;
  }>({});
  const searchContainerRef = useRef<HTMLDivElement>(null);
  // Handle click outside search to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
      searchContainerRef.current &&
      !searchContainerRef.current.contains(event.target as Node))
      {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const handleLocationClick = (id: string) => {
    onSelectLocation(id);
    navigate('user-parking-detail');
  };
  const handleMarkerClick = (loc: any) => {
    setMapCenter([loc.lat, loc.lng]);
    // Scroll list to item
    const el = listRefs.current[loc.id];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  };
  const handleQuickLink = (city: string, lat: number, lng: number) => {
    setSearchQuery(city);
    setMapCenter([lat, lng]);
    setIsSearchFocused(false);
  };
  // Create custom SVG icons for markers based on capacity
  const createCustomIcon = (loc: any, isHovered: boolean) => {
    const capacityPct = loc.availableSlots / loc.totalSlots;
    let color = '#FF4D6A'; // Red (Full)
    if (capacityPct > 0.2)
    color = '#C9FF3F'; // Lime (Good)
    else if (capacityPct > 0) color = '#FFC92C'; // Amber (Filling up)
    const pulseClass = isHovered ? 'animate-ping' : '';
    const scale = isHovered ? 'scale-110' : 'scale-100';
    const html = `
      <div class="relative flex items-center justify-center transition-transform duration-300 ${scale}">
        <div class="absolute w-full h-full rounded-full opacity-40 ${pulseClass}" style="background-color: ${color}"></div>
        <div class="relative px-3 py-1.5 rounded-full shadow-lg font-bold text-sm border-2 text-[#0B0114] flex items-center" style="background-color: ${color}; border-color: ${color}">
          ₹${loc.pricePerHour}
        </div>
        <div class="absolute -bottom-2 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent" style="border-top-color: ${color}"></div>
      </div>
    `;
    return L.divIcon({
      html,
      className: 'custom-leaflet-icon',
      iconSize: [60, 30],
      iconAnchor: [30, 30]
    });
  };
  return (
    <div className="h-screen bg-[#0B0114] flex flex-col text-white overflow-hidden">
      {/* Glassmorphism Header */}
      <header className="absolute top-0 left-0 w-full z-[1000] pointer-events-none p-4 sm:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-start pointer-events-auto">
          <div
            className="flex items-center cursor-pointer group bg-[#0B0114]/80 backdrop-blur-md p-2 pr-4 rounded-2xl border border-white/10 shadow-xl"
            onClick={() => navigate('landing')}>

            <div className="bg-[#FFC92C] p-1.5 rounded-xl mr-3 group-hover:bg-[#FFD54F] transition-colors">
              <NavigationIcon className="w-5 h-5 text-[#0B0114] transform rotate-45" />
            </div>
            <span className="text-xl font-bold text-white font-heading tracking-wide hidden sm:block">
              SpotHai
            </span>
          </div>

          {/* Global Search Bar */}
          <div
            className="flex-1 max-w-2xl mx-4 relative"
            ref={searchContainerRef}>

            <div
              className={`relative bg-[#0B0114]/90 backdrop-blur-xl border ${isSearchFocused ? 'border-[#FFC92C]' : 'border-white/20'} rounded-2xl shadow-2xl overflow-hidden flex items-center p-2 transition-colors`}>

              <SearchIcon
                className={`h-5 w-5 ml-3 ${isSearchFocused ? 'text-[#FFC92C]' : 'text-[#94A3B8]'}`} />

              <input
                type="text"
                className="flex-1 bg-transparent border-none px-4 py-2 text-white placeholder-[#94A3B8] focus:outline-none focus:ring-0"
                placeholder="Enter area, landmark or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)} />

              <Button variant="primary" size="sm" className="rounded-xl">
                Search
              </Button>
            </div>

            {/* Zero-State Suggestions Dropdown */}
            <AnimatePresence>
              {isSearchFocused && !searchQuery &&
              <motion.div
                initial={{
                  opacity: 0,
                  y: -10
                }}
                animate={{
                  opacity: 1,
                  y: 0
                }}
                exit={{
                  opacity: 0,
                  y: -10
                }}
                className="absolute top-full left-0 w-full mt-2 bg-[#1A0232]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[1001]">

                  <div className="p-3 border-b border-white/5">
                    <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">
                      Quick Links
                    </p>
                  </div>
                  <div className="p-2">
                    {[
                  {
                    name: 'Mumbai',
                    lat: 19.076,
                    lng: 72.8777
                  },
                  {
                    name: 'Delhi',
                    lat: 28.7041,
                    lng: 77.1025
                  },
                  {
                    name: 'Bangalore',
                    lat: 12.9716,
                    lng: 77.5946
                  },
                  {
                    name: 'Pune',
                    lat: 18.5204,
                    lng: 73.8567
                  }].
                  map((city) =>
                  <button
                    key={city.name}
                    onClick={() =>
                    handleQuickLink(city.name, city.lat, city.lng)
                    }
                    className="w-full flex items-center px-4 py-3 hover:bg-white/5 rounded-xl transition-colors text-left">

                        <MapIcon className="w-5 h-5 text-[#FFC92C] mr-3" />
                        <span className="text-white font-medium">
                          {city.name}
                        </span>
                      </button>
                  )}
                  </div>
                </motion.div>
              }
            </AnimatePresence>

            {/* Smart Filter Tray */}
            <div className="mt-2 flex flex-wrap gap-2 justify-center sm:justify-start">
              <div className="bg-[#0B0114]/80 backdrop-blur-md border border-white/10 rounded-xl p-1 flex space-x-1">
                {[
                {
                  id: 'bike',
                  icon: <BikeIcon className="w-4 h-4" />
                },
                {
                  id: 'car',
                  icon: <CarIcon className="w-4 h-4" />
                },
                {
                  id: 'suv',
                  icon: <TruckIcon className="w-4 h-4" />
                }].
                map((v) =>
                <button
                  key={v.id}
                  onClick={() => setVehicleType(v.id as any)}
                  className={`p-2 rounded-lg transition-colors ${vehicleType === v.id ? 'bg-[#FFC92C] text-[#0B0114]' : 'text-[#94A3B8] hover:bg-white/10'}`}>

                    {v.icon}
                  </button>
                )}
              </div>

              <div className="bg-[#0B0114]/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 flex items-center space-x-3">
                <ClockIcon className="w-4 h-4 text-[#94A3B8]" />
                <span className="text-sm text-white font-medium w-16">
                  {timeForecast === 0 ? 'Now' : `+${timeForecast}h`}
                </span>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="1"
                  value={timeForecast}
                  onChange={(e) => setTimeForecast(Number(e.target.value))}
                  className="w-24 accent-[#C9FF3F]" />

              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-[#0B0114]/80 backdrop-blur-md p-2 rounded-2xl border border-white/10">
            <button
              onClick={() => navigate('user-booking-history')}
              className="text-[#94A3B8] hover:text-[#FFC92C] font-medium text-sm hidden sm:block px-3 transition-colors">

              Bookings
            </button>
            <div
              onClick={() => navigate('user-profile')}
              className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center cursor-pointer border border-white/10 overflow-hidden hover:border-[#FFC92C] transition-colors">

              <UserIcon className="w-5 h-5 text-[#94A3B8]" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row h-full pt-24 md:pt-0">
        {/* Left Panel - Scrollable Listings */}
        <div className="w-full md:w-[400px] flex flex-col bg-[#0B0114] border-r border-white/10 h-[40vh] md:h-full z-10 md:pt-32 shrink-0">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#0B0114] sticky top-0 z-20">
            <h2 className="text-lg font-bold text-white font-heading">
              Available Spots
            </h2>
            <Badge variant="success">{parkingLocations.length} Found</Badge>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {parkingLocations.map((location) =>
            <div
              key={location.id}
              ref={(el) => listRefs.current[location.id] = el}
              onMouseEnter={() => setHoveredLocation(location.id)}
              onMouseLeave={() => setHoveredLocation(null)}>

                <Card
                hover
                onClick={() => handleLocationClick(location.id)}
                className={`flex flex-col overflow-hidden group transition-all duration-300 ${hoveredLocation === location.id ? 'border-[#FFC92C] shadow-[0_0_15px_rgba(255,201,44,0.2)]' : ''}`}>

                  <div className="h-32 relative">
                    <img
                    src={location.image}
                    alt={location.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100" />

                    <div className="absolute top-2 left-2">
                      <Badge
                      variant={
                      location.availableSlots > 10 ?
                      'success' :
                      location.availableSlots > 0 ?
                      'warning' :
                      'error'
                      }>

                        {location.availableSlots > 0 ?
                      `${location.availableSlots} spots` :
                      'Full'}
                      </Badge>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-[#0B0114]/80 backdrop-blur px-2 py-1 rounded text-xs font-bold text-white">
                      {location.distance}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-base font-bold text-white line-clamp-1 font-heading">
                        {location.name}
                      </h3>
                      <div className="flex items-center bg-white/5 px-1.5 py-0.5 rounded text-xs font-medium text-[#FFC92C] shrink-0 ml-2">
                        <StarIcon className="w-3 h-3 mr-1 fill-current" />
                        {location.rating}
                      </div>
                    </div>

                    <p className="text-sm text-[#94A3B8] flex items-center mb-4 line-clamp-1">
                      <MapPinIcon className="w-3.5 h-3.5 mr-1 shrink-0" />
                      {location.address}
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <div className="text-sm">
                        <span className="text-2xl font-bold text-[#FFC92C]">
                          ₹{location.pricePerHour}
                        </span>
                        <span className="text-[#94A3B8]">/hr</span>
                      </div>
                      <Button variant="primary" size="sm">
                        Book Now
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Leaflet Map */}
        <div className="flex-1 relative h-[60vh] md:h-full z-0">
          <MapContainer
            center={mapCenter}
            zoom={14}
            zoomControl={false}
            className="w-full h-full bg-[#0B0114]">

            {/* Dark mode map tiles (CartoDB Dark Matter) */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>' />

            <MapUpdater center={mapCenter} />

            {parkingLocations.map((loc) =>
            <Marker
              key={loc.id}
              position={[loc.lat, loc.lng]}
              icon={createCustomIcon(loc, hoveredLocation === loc.id)}
              eventHandlers={{
                click: () => handleMarkerClick(loc),
                mouseover: () => setHoveredLocation(loc.id),
                mouseout: () => setHoveredLocation(null)
              }}>

                <Popup className="custom-popup">
                  <div className="p-1 text-center">
                    <p className="font-bold text-gray-900">{loc.name}</p>
                    <p className="text-sm text-gray-600">
                      {loc.availableSlots} slots available
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>

          {/* Map Controls Overlay */}
          <div className="absolute bottom-6 right-6 flex flex-col space-y-2 z-[400]">
            <button className="w-12 h-12 bg-[#1A0232]/90 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl flex items-center justify-center text-white hover:bg-white/10 transition-colors">
              <NavigationIcon className="w-5 h-5 text-[#C9FF3F]" />
            </button>
          </div>
        </div>
      </div>

      {/* Global CSS for Leaflet overrides */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .leaflet-container { background: #0B0114; font-family: 'Inter', sans-serif; }
        .custom-leaflet-icon { background: transparent; border: none; }
        .leaflet-popup-content-wrapper { border-radius: 12px; padding: 0; overflow: hidden; }
        .leaflet-popup-content { margin: 8px 12px; }
      `
        }} />

    </div>);

}