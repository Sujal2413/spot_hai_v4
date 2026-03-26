import { ParkingLocation, ParkingSlot } from './types';

export type SeededLot = ParkingLocation & {
  slug: string;
  vehicleTypes: Array<'car' | 'bike' | 'suv'>;
};

export const SEEDED_LOTS: SeededLot[] = [
  {
    id: 'vertex-bkc',
    slug: 'vertex-bkc',
    name: 'Vertex Deck BKC',
    address: 'Bandra Kurla Complex, Mumbai',
    lat: 19.0596,
    lng: 72.8656,
    totalSlots: 100,
    availableSlots: 68,
    pricePerHour: 120,
    distance: '1.4 km',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1200&q=80',
    floors: 4,
    amenities: ['EV Charging', 'CCTV', 'Covered', 'Valet', '24/7'],
    operatorName: 'Vertex Mobility',
    operatingHours: '24/7',
    vehicleTypes: ['car', 'bike', 'suv']
  },
  {
    id: 'aerohub-t2',
    slug: 'aerohub-t2',
    name: 'AeroHub Terminal Deck',
    address: 'Terminal 2 Connector Road, Mumbai',
    lat: 19.0968,
    lng: 72.875,
    totalSlots: 150,
    availableSlots: 112,
    pricePerHour: 160,
    distance: '3.1 km',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80',
    floors: 5,
    amenities: ['CCTV', 'Covered', 'Fast Exit', '24/7', 'EV Charging'],
    operatorName: 'AeroHub Ltd',
    operatingHours: '24/7',
    vehicleTypes: ['car', 'suv']
  },
  {
    id: 'lakefront-powai',
    slug: 'lakefront-powai',
    name: 'Lakefront Podium',
    address: 'Powai Lakefront Promenade, Mumbai',
    lat: 19.1176,
    lng: 72.906,
    totalSlots: 120,
    availableSlots: 94,
    pricePerHour: 90,
    distance: '4.6 km',
    rating: 4.6,
    image:
      'https://images.unsplash.com/photo-1486006920555-c77dcf18193c?w=1200&q=80',
    floors: 3,
    amenities: ['CCTV', 'Covered', '24/7', 'Mobility Access'],
    operatorName: 'Lakefront Group',
    operatingHours: '6:00 AM - 12:00 AM',
    vehicleTypes: ['car', 'bike']
  },
  {
    id: 'nariman-arcade',
    slug: 'nariman-arcade',
    name: 'Arcade Tower Vault',
    address: 'Nariman Point Arcade Tower, Mumbai',
    lat: 18.9256,
    lng: 72.8242,
    totalSlots: 80,
    availableSlots: 39,
    pricePerHour: 140,
    distance: '2.3 km',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200&q=80',
    floors: 4,
    amenities: ['Covered', 'CCTV', 'Valet', '24/7'],
    operatorName: 'Arcade Tower Mobility',
    operatingHours: '24/7',
    vehicleTypes: ['car', 'suv']
  }
];

export const SEEDED_OPERATOR_DATA = {
  revenue: { thisMonth: 124500, lastMonth: 98200, growth: 26.8 },
  occupancy: { current: 64, peak: 89 },
  alerts: [
    {
      type: 'overstay',
      message: 'Slot B-12 overstayed by 45 minutes',
      severity: 'high'
    },
    {
      type: 'payment_failure',
      message: 'Payment failed for booking #BK-2041',
      severity: 'medium'
    },
    {
      type: 'maintenance',
      message: 'Ramp 2 sensor needs recalibration',
      severity: 'low'
    }
  ],
  slots: Array.from({ length: 40 }, (_, index) => {
    const statuses = ['free', 'free', 'free', 'occupied', 'soft_locked', 'maintenance'];
    const slotNumber = index + 1;
    return {
      id: `slot-${slotNumber}`,
      label: `${String.fromCharCode(65 + Math.floor(index / 10))}-${(index % 10) + 1}`,
      status: statuses[index % statuses.length] as
        | 'free'
        | 'occupied'
        | 'soft_locked'
        | 'maintenance'
    };
  })
};

export const SEEDED_DRIVER_DATA = {
  reservations: [
    {
      id: 'DRV-201',
      lotName: 'Vertex Deck BKC',
      slot: 'F2-C4',
      time: 'Today, 6:30 PM',
      status: 'upcoming'
    },
    {
      id: 'DRV-184',
      lotName: 'Lakefront Podium',
      slot: 'F1-A2',
      time: 'Tomorrow, 9:00 AM',
      status: 'upcoming'
    }
  ],
  stats: {
    savedHours: 14,
    favoriteLots: 3,
    activePasses: 1
  }
};

export const SEEDED_ADMIN_DATA = {
  totalSites: 18,
  liveBays: 313,
  networkOccupancy: 64,
  grossBookingValue: 1840000,
  operators: [
    { name: 'ParkCorp Mumbai', lots: 4, status: 'active' },
    { name: 'AeroHubs Ltd', lots: 2, status: 'active' },
    { name: 'Lakefront Group', lots: 1, status: 'pending' }
  ]
};

export const SEEDED_OPERATOR_LOTS = [
  {
    id: 'vertex-bkc',
    name: 'Vertex Deck BKC',
    occupancy: 68,
    capacity: 100,
    revenue: 482000,
    status: 'live'
  },
  {
    id: 'aerohub-t2',
    name: 'AeroHub Terminal Deck',
    occupancy: 74,
    capacity: 150,
    revenue: 612500,
    status: 'live'
  }
];

export const SEEDED_PRICING_RULES = [
  { id: 'weekday-core', label: 'Weekday Core', price: 120, active: true },
  { id: 'airport-premium', label: 'Airport Premium', price: 160, active: true },
  { id: 'night-owl', label: 'Night Owl', price: 90, active: false }
];

export const SEEDED_OPERATOR_REPORTS = {
  avgOccupancy: 71,
  repeatDrivers: 42,
  incidents: 3,
  days: [
    { label: 'Mon', revenue: 16400 },
    { label: 'Tue', revenue: 18300 },
    { label: 'Wed', revenue: 17100 },
    { label: 'Thu', revenue: 19800 },
    { label: 'Fri', revenue: 22400 }
  ]
};

export const SEEDED_ADMIN_ANALYTICS = {
  newUsers: 1284,
  repeatBookings: 67,
  completionRate: 93,
  topCities: ['Mumbai', 'Pune', 'Bengaluru']
};

export const SERVICES_LIST = [
  { name: 'user-service', port: 4001 },
  { name: 'booking-service', port: 4002 },
  { name: 'payment-service', port: 4003 },
  { name: 'operator-service', port: 4004 },
  { name: 'notification-service', port: 4005 },
  { name: 'analytics-service', port: 4006 },
  { name: 'pricing-service', port: 4007 },
  { name: 'admin-service', port: 4008 }
];

export function findSeededLotByIdOrSlug(identifier: string) {
  return SEEDED_LOTS.find(
    (lot) => lot.id === identifier || lot.slug === identifier
  );
}

export function buildSeededParkingSlots(identifier: string) {
  const lot = findSeededLotByIdOrSlug(identifier);
  if (!lot) {
    return [] as ParkingSlot[];
  }

  const slots: ParkingSlot[] = [];
  const floors = Math.max(lot.floors, 1);
  const slotsPerFloor = Math.ceil(lot.totalSlots / floors);
  const cols = 5;
  const rows = Math.ceil(slotsPerFloor / cols);
  let slotIndex = 0;

  for (let floor = 1; floor <= floors; floor += 1) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (slotIndex >= lot.totalSlots) {
          break;
        }

        const isAvailable = slotIndex < lot.availableSlots;
        const typeCycle: ParkingSlot['type'][] = ['regular', 'regular', 'ev', 'compact', 'handicap'];
        slots.push({
          id: `${lot.id}-F${floor}-${row}-${col}`,
          label: `F${floor}-${String.fromCharCode(65 + row)}${col + 1}`,
          floor,
          row,
          col,
          status: isAvailable ? 'available' : 'occupied',
          type: typeCycle[slotIndex % typeCycle.length]
        });
        slotIndex += 1;
      }
    }
  }

  return slots;
}
