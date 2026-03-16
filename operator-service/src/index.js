import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4004);

const SEEDED_LOTS = [
  {
    id: 'vertex-bkc',
    slug: 'vertex-bkc',
    name: 'Vertex Deck BKC',
    address: 'Bandra Kurla Complex, Mumbai',
    pricePerHour: 120,
    availableSlots: 68,
    totalSlots: 100,
    lat: 19.0596,
    lng: 72.8656,
    amenities: ['EV Charging', 'CCTV', 'Covered', 'Valet', '24/7'],
    vehicleTypes: ['car', 'bike', 'suv']
  },
  {
    id: 'aerohub-t2',
    slug: 'aerohub-t2',
    name: 'AeroHub Terminal Deck',
    address: 'Terminal 2 Connector Road, Mumbai',
    pricePerHour: 160,
    availableSlots: 112,
    totalSlots: 150,
    lat: 19.0968,
    lng: 72.875,
    amenities: ['CCTV', 'Covered', 'Fast Exit', '24/7', 'EV Charging'],
    vehicleTypes: ['car', 'suv']
  },
  {
    id: 'lakefront-powai',
    slug: 'lakefront-powai',
    name: 'Lakefront Podium',
    address: 'Powai Lakefront Promenade, Mumbai',
    pricePerHour: 90,
    availableSlots: 94,
    totalSlots: 120,
    lat: 19.1176,
    lng: 72.906,
    amenities: ['CCTV', 'Covered', '24/7', 'Mobility Access'],
    vehicleTypes: ['car', 'bike']
  },
  {
    id: 'nariman-arcade',
    slug: 'nariman-arcade',
    name: 'Arcade Tower Vault',
    address: 'Nariman Point Arcade Tower, Mumbai',
    pricePerHour: 140,
    availableSlots: 39,
    totalSlots: 80,
    lat: 18.9256,
    lng: 72.8242,
    amenities: ['Covered', 'CCTV', 'Valet', '24/7'],
    vehicleTypes: ['car', 'suv']
  }
];

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'operator-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/operator/lots', (req, res) => {
  const query = String(req.query.query || '').toLowerCase();
  const vehicle = String(req.query.vehicle || '').toLowerCase();
  const location = String(req.query.location || '').toLowerCase();

  const filtered = SEEDED_LOTS.filter((lot) => {
    const matchesQuery =
      !query ||
      lot.name.toLowerCase().includes(query) ||
      lot.address.toLowerCase().includes(query);
    const matchesVehicle = !vehicle || lot.vehicleTypes.includes(vehicle);
    const matchesLocation = !location || lot.address.toLowerCase().includes(location);
    return matchesQuery && matchesVehicle && matchesLocation;
  });

  res.json(filtered);
});

app.post('/api/operator/register', (req, res) => {
  res.status(201).json({
    id: `operator-${Date.now()}`,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
    operator: req.body?.business_name || 'Vertex Mobility Partners'
  });
});

app.get('/api/operator/dashboard', (_req, res) => {
  res.json({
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
      return {
        id: `slot-${index + 1}`,
        label: `${String.fromCharCode(65 + Math.floor(index / 10))}-${(index % 10) + 1}`,
        status: statuses[index % statuses.length]
      };
    })
  });
});

app.listen(PORT, HOST, () => {
  console.log(`operator-service listening on http://${HOST}:${PORT}`);
});
