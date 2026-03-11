import {
  ParkingLocation,
  ParkingSlot,
  Booking,
  User,
  Operator,
  RevenueData } from
'./types';

export const parkingLocations: ParkingLocation[] = [
{
  id: 'loc-1',
  name: 'Central Mall Parking',
  address: '123 Main Street, Downtown',
  lat: 12.9716,
  lng: 77.5946,
  totalSlots: 120,
  availableSlots: 34,
  pricePerHour: 40,
  distance: '0.3 km',
  rating: 4.5,
  image:
  'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=400&h=250&fit=crop',
  floors: 3,
  amenities: ['CCTV', 'EV Charging', '24/7 Security', 'Covered'],
  operatorName: 'ParkSafe Ltd.',
  operatingHours: '6:00 AM - 11:00 PM'
},
{
  id: 'loc-2',
  name: 'Tech Park Tower B',
  address: '456 Innovation Drive, Tech District',
  lat: 12.9756,
  lng: 77.5986,
  totalSlots: 200,
  availableSlots: 78,
  pricePerHour: 30,
  distance: '0.8 km',
  rating: 4.2,
  image:
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=400&h=250&fit=crop',
  floors: 4,
  amenities: ['CCTV', 'Covered', 'Valet'],
  operatorName: 'TechPark Mgmt.',
  operatingHours: '24/7'
},
{
  id: 'loc-3',
  name: 'City Center Plaza',
  address: '789 Commerce Road, Business Hub',
  lat: 12.968,
  lng: 77.591,
  totalSlots: 80,
  availableSlots: 12,
  pricePerHour: 50,
  distance: '1.2 km',
  rating: 4.7,
  image:
  'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=400&h=250&fit=crop',
  floors: 2,
  amenities: ['CCTV', 'EV Charging', '24/7 Security', 'Covered', 'Car Wash'],
  operatorName: 'UrbanPark Co.',
  operatingHours: '5:00 AM - 12:00 AM'
},
{
  id: 'loc-4',
  name: 'Railway Station Lot',
  address: '22 Station Road, Central',
  lat: 12.979,
  lng: 77.572,
  totalSlots: 150,
  availableSlots: 56,
  pricePerHour: 25,
  distance: '1.5 km',
  rating: 3.9,
  image:
  'https://images.unsplash.com/photo-1621929747188-0b4dc28498d6?w=400&h=250&fit=crop',
  floors: 1,
  amenities: ['CCTV', 'Open Air'],
  operatorName: 'RailPark Services',
  operatingHours: '24/7'
},
{
  id: 'loc-5',
  name: 'Greenfield Hospital Parking',
  address: '55 Health Avenue, Medical District',
  lat: 12.965,
  lng: 77.605,
  totalSlots: 60,
  availableSlots: 8,
  pricePerHour: 35,
  distance: '2.0 km',
  rating: 4.1,
  image:
  'https://images.unsplash.com/photo-1567449303078-57ad995bd329?w=400&h=250&fit=crop',
  floors: 2,
  amenities: ['CCTV', 'Covered', 'Wheelchair Access'],
  operatorName: 'MedPark Solutions',
  operatingHours: '24/7'
}];


export function generateParkingSlots(locationId: string): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  const location = parkingLocations.find((l) => l.id === locationId);
  if (!location) return slots;

  const floors = location.floors;
  const slotsPerFloor = Math.ceil(location.totalSlots / floors);
  const cols = 8;
  const rows = Math.ceil(slotsPerFloor / cols);

  let slotIndex = 0;
  for (let floor = 1; floor <= floors; floor++) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (slotIndex >= location.totalSlots) break;
        const isOccupied =
        Math.random() > location.availableSlots / location.totalSlots;
        const types: ParkingSlot['type'][] = [
        'regular',
        'regular',
        'regular',
        'regular',
        'handicap',
        'ev',
        'compact'];

        slots.push({
          id: `${locationId}-F${floor}-${row}-${col}`,
          label: `F${floor}-${String.fromCharCode(65 + row)}${col + 1}`,
          floor,
          row,
          col,
          status: isOccupied ? 'occupied' : 'available',
          type: types[Math.floor(Math.random() * types.length)]
        });
        slotIndex++;
      }
    }
  }
  return slots;
}

export const bookings: Booking[] = [
{
  id: 'BK-001',
  locationId: 'loc-1',
  locationName: 'Central Mall Parking',
  locationAddress: '123 Main Street, Downtown',
  slotLabel: 'F1-A3',
  floor: 1,
  userId: 'user-1',
  userName: 'Rahul Sharma',
  vehicleNumber: 'KA-01-AB-1234',
  startTime: '2026-03-09T10:00:00',
  endTime: '2026-03-09T14:00:00',
  duration: '4 hours',
  totalCost: 160,
  status: 'active',
  qrCode: 'BK-001-QR',
  createdAt: '2026-03-09T09:30:00'
},
{
  id: 'BK-002',
  locationId: 'loc-2',
  locationName: 'Tech Park Tower B',
  locationAddress: '456 Innovation Drive, Tech District',
  slotLabel: 'F2-C5',
  floor: 2,
  userId: 'user-1',
  userName: 'Rahul Sharma',
  vehicleNumber: 'KA-01-AB-1234',
  startTime: '2026-03-08T08:00:00',
  endTime: '2026-03-08T18:00:00',
  duration: '10 hours',
  totalCost: 300,
  status: 'completed',
  qrCode: 'BK-002-QR',
  createdAt: '2026-03-08T07:45:00'
},
{
  id: 'BK-003',
  locationId: 'loc-3',
  locationName: 'City Center Plaza',
  locationAddress: '789 Commerce Road, Business Hub',
  slotLabel: 'F1-B2',
  floor: 1,
  userId: 'user-2',
  userName: 'Priya Patel',
  vehicleNumber: 'MH-02-CD-5678',
  startTime: '2026-03-10T09:00:00',
  endTime: '2026-03-10T12:00:00',
  duration: '3 hours',
  totalCost: 150,
  status: 'upcoming',
  qrCode: 'BK-003-QR',
  createdAt: '2026-03-09T15:00:00'
},
{
  id: 'BK-004',
  locationId: 'loc-1',
  locationName: 'Central Mall Parking',
  locationAddress: '123 Main Street, Downtown',
  slotLabel: 'F2-D1',
  floor: 2,
  userId: 'user-3',
  userName: 'Amit Kumar',
  vehicleNumber: 'DL-03-EF-9012',
  startTime: '2026-03-09T11:00:00',
  endTime: '2026-03-09T15:00:00',
  duration: '4 hours',
  totalCost: 160,
  status: 'active',
  qrCode: 'BK-004-QR',
  createdAt: '2026-03-09T10:30:00'
},
{
  id: 'BK-005',
  locationId: 'loc-4',
  locationName: 'Railway Station Lot',
  locationAddress: '22 Station Road, Central',
  slotLabel: 'F1-A7',
  floor: 1,
  userId: 'user-1',
  userName: 'Rahul Sharma',
  vehicleNumber: 'KA-01-AB-1234',
  startTime: '2026-03-07T06:00:00',
  endTime: '2026-03-07T20:00:00',
  duration: '14 hours',
  totalCost: 350,
  status: 'completed',
  qrCode: 'BK-005-QR',
  createdAt: '2026-03-07T05:30:00'
},
{
  id: 'BK-006',
  locationId: 'loc-5',
  locationName: 'Greenfield Hospital Parking',
  locationAddress: '55 Health Avenue, Medical District',
  slotLabel: 'F1-B4',
  floor: 1,
  userId: 'user-4',
  userName: 'Sneha Reddy',
  vehicleNumber: 'TN-04-GH-3456',
  startTime: '2026-03-09T13:00:00',
  endTime: '2026-03-09T16:00:00',
  duration: '3 hours',
  totalCost: 105,
  status: 'active',
  qrCode: 'BK-006-QR',
  createdAt: '2026-03-09T12:30:00'
}];


export const users: User[] = [
{
  id: 'user-1',
  name: 'Rahul Sharma',
  email: 'rahul@email.com',
  phone: '+91 98765 43210',
  vehicleNumber: 'KA-01-AB-1234',
  joinedDate: '2025-11-15',
  totalBookings: 23,
  status: 'active'
},
{
  id: 'user-2',
  name: 'Priya Patel',
  email: 'priya@email.com',
  phone: '+91 87654 32109',
  vehicleNumber: 'MH-02-CD-5678',
  joinedDate: '2025-12-01',
  totalBookings: 15,
  status: 'active'
},
{
  id: 'user-3',
  name: 'Amit Kumar',
  email: 'amit@email.com',
  phone: '+91 76543 21098',
  vehicleNumber: 'DL-03-EF-9012',
  joinedDate: '2026-01-10',
  totalBookings: 8,
  status: 'active'
},
{
  id: 'user-4',
  name: 'Sneha Reddy',
  email: 'sneha@email.com',
  phone: '+91 65432 10987',
  vehicleNumber: 'TN-04-GH-3456',
  joinedDate: '2026-01-20',
  totalBookings: 12,
  status: 'active'
},
{
  id: 'user-5',
  name: 'Vikram Singh',
  email: 'vikram@email.com',
  phone: '+91 54321 09876',
  vehicleNumber: 'RJ-05-IJ-7890',
  joinedDate: '2026-02-05',
  totalBookings: 5,
  status: 'suspended'
},
{
  id: 'user-6',
  name: 'Anita Desai',
  email: 'anita@email.com',
  phone: '+91 43210 98765',
  vehicleNumber: 'GJ-06-KL-2345',
  joinedDate: '2026-02-15',
  totalBookings: 3,
  status: 'active'
}];


export const operators: Operator[] = [
{
  id: 'op-1',
  name: 'Rajesh Gupta',
  email: 'rajesh@parksafe.com',
  phone: '+91 99887 76655',
  companyName: 'ParkSafe Ltd.',
  locationCount: 3,
  totalSlots: 350,
  status: 'approved',
  appliedDate: '2025-10-01',
  documents: ['Business License', 'Land Deed', 'Insurance'],
  revenue: 245000
},
{
  id: 'op-2',
  name: 'Meera Nair',
  email: 'meera@techpark.com',
  phone: '+91 88776 65544',
  companyName: 'TechPark Mgmt.',
  locationCount: 1,
  totalSlots: 200,
  status: 'approved',
  appliedDate: '2025-11-15',
  documents: ['Business License', 'Lease Agreement'],
  revenue: 180000
},
{
  id: 'op-3',
  name: 'Suresh Iyer',
  email: 'suresh@urbanpark.com',
  phone: '+91 77665 54433',
  companyName: 'UrbanPark Co.',
  locationCount: 2,
  totalSlots: 160,
  status: 'approved',
  appliedDate: '2025-12-01',
  documents: ['Business License', 'Land Deed', 'Insurance', 'Fire Safety'],
  revenue: 320000
},
{
  id: 'op-4',
  name: 'Kavita Joshi',
  email: 'kavita@newpark.com',
  phone: '+91 66554 43322',
  companyName: 'NewPark Ventures',
  locationCount: 0,
  totalSlots: 0,
  status: 'pending',
  appliedDate: '2026-03-05',
  documents: ['Business License', 'Land Deed'],
  revenue: 0
},
{
  id: 'op-5',
  name: 'Deepak Mehta',
  email: 'deepak@citypark.com',
  phone: '+91 55443 32211',
  companyName: 'CityPark Solutions',
  locationCount: 0,
  totalSlots: 0,
  status: 'pending',
  appliedDate: '2026-03-07',
  documents: ['Business License', 'Lease Agreement', 'Insurance'],
  revenue: 0
}];


export const revenueData: RevenueData[] = [
{ date: 'Mon', revenue: 4200, bookings: 42 },
{ date: 'Tue', revenue: 3800, bookings: 38 },
{ date: 'Wed', revenue: 5100, bookings: 51 },
{ date: 'Thu', revenue: 4700, bookings: 47 },
{ date: 'Fri', revenue: 6200, bookings: 62 },
{ date: 'Sat', revenue: 7500, bookings: 75 },
{ date: 'Sun', revenue: 5800, bookings: 58 }];


export const platformStats = {
  totalUsers: 1247,
  totalOperators: 23,
  totalBookings: 8934,
  totalRevenue: 2450000,
  activeBookings: 156,
  totalLocations: 45,
  avgRating: 4.3,
  monthlyGrowth: 12.5
};