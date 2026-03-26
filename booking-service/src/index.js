import express from 'express';
import mongoose from 'mongoose';
import bookingRoutes from './routes/booking.routes.js';
import { ensureDemoSlots } from './lib/seedDemoSlots.js';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4002);
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/spothai';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'booking-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.use('/api/bookings', bookingRoutes);

app.use((error, _req, res, _next) => {
  console.error('[booking-service] request failed', error);
  res.status(500).json({
    error: 'booking_service_error',
    message: 'Unable to create booking right now.'
  });
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  await ensureDemoSlots();

  app.listen(PORT, HOST, () => {
    console.log(`Booking service listening on http://${HOST}:${PORT}`);
  });
}

start().catch((error) => {
  console.error('[booking-service] startup failed', error);
  process.exit(1);
});
