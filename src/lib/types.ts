export interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  totalSlots: number;
  availableSlots: number;
  pricePerHour: number;
  distance: string;
  rating: number;
  image: string;
  floors: number;
  amenities: string[];
  operatorName: string;
  operatingHours: string;
}

export interface ParkingSlot {
  id: string;
  label: string;
  floor: number;
  row: number;
  col: number;
  status:
    | 'available'
    | 'occupied'
    | 'reserved'
    | 'disabled'
    | 'soft_locked';
  type: 'regular' | 'handicap' | 'ev' | 'compact';
}

export interface Booking {
  id: string;
  locationId: string;
  locationName: string;
  locationAddress: string;
  slotLabel: string;
  floor: number;
  userId: string;
  userName: string;
  vehicleNumber: string;
  startTime: string;
  endTime: string;
  duration: string;
  totalCost: number;
  status: 'active' | 'completed' | 'cancelled' | 'upcoming';
  qrCode: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  joinedDate: string;
  totalBookings: number;
  status: 'active' | 'suspended';
}

export interface Operator {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  locationCount: number;
  totalSlots: number;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  documents: string[];
  revenue: number;
}

export interface LayoutSlot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'slot' | 'entry' | 'exit' | 'road' | 'disabled';
  label: string;
  rotation: number;
}

export interface FloorLayout {
  floor: number;
  name: string;
  slots: LayoutSlot[];
  width: number;
  height: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export type AppView =
'landing' |
'user-login' |
'user-signup' |
'user-verify' |
'driver-dashboard' |
'user-search' |
'user-search-results' |
'user-parking-detail' |
'user-booking-confirm' |
'user-qr-code' |
'user-booking-history' |
'user-profile' |
'operator-register' |
'operator-setup' |
'operator-layout-builder' |
'operator-dashboard' |
'operator-lots' |
'operator-pricing' |
'operator-reports' |
'admin-dashboard' |
'admin-services' |
'admin-operators' |
'admin-analytics' |
'admin-verification' |
'admin-users' |
'admin-bookings' |
'not-found' |
'server-error' |
'forbidden-403';

// NEW TYPES FOR PARKING ENGINE & LAYOUT BUILDER
export type SlotSizeCategory = 'bike' | 'car' | 'suv' | 'van';
export type VehicleSlotType = Exclude<SlotSizeCategory, 'van'>;

export interface CanvasElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type:
  'car-slot' |
  'bike-slot' |
  'suv-slot' |
  'entry' |
  'exit' |
  'lane' |
  'wall' |
  'ramp';
  label: string;
  rotation: number;
  floor: number;
  vehicleType?: VehicleSlotType;
}

export interface FloorDesign {
  floor: number;
  name: string;
  elements: CanvasElement[];
}

export interface ParkingDesign {
  landWidth: number;
  landHeight: number;
  floors: FloorDesign[];
  name: string;
}

// NEW TYPES FOR BATCH 2
export interface SavedVehicle {
  id: string;
  plateNumber: string;
  type: 'car' | 'bike' | 'suv';
  nickname: string;
  isPrimary: boolean;
}

export interface GroundVehicle {
  id: string;
  vehicleNumber: string;
  slotLabel: string;
  entryTime: string;
  vehicleType: 'car' | 'bike' | 'suv';
  driverName: string;
  bookingId?: string;
  isWalkIn: boolean;
}

export interface BookingAlternativeSlot {
  id: string;
  lotId: string;
  label: string;
  floor: number;
  status: 'available' | 'soft_locked' | 'occupied';
  sizeCategory: SlotSizeCategory;
  softLockExpires: string | null;
}

export interface BookingConflictResponse {
  error: 'slot_taken';
  message: string;
  alternatives: BookingAlternativeSlot[];
}

export interface BookingCreateResponse {
  id: string;
  lotId: string;
  slotId: string;
  slotLabel: string;
  status: 'confirmed';
  vehicleType: SlotSizeCategory;
  softLockExpires: string;
  createdAt: string;
}
