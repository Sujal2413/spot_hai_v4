import './loadEnv.js';
import express from 'express';
import authRoutes from './routes/auth.routes.js';
import { getAccountStats } from './lib/accountStore.js';
import { getAuthStats } from './lib/otpStore.js';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4001);

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'user-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime(),
    auth: {
      ...getAuthStats(),
      ...getAccountStats()
    }
  });
});

app.use('/api/auth', authRoutes);

app.get('/api/user/dashboard', (_req, res) => {
  res.json({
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
  });
});

app.use((error, _req, res, _next) => {
  console.error('[user-service] request failed', error);
  res.status(500).json({
    error: 'user_service_error',
    message: 'Unable to complete the authentication request right now.'
  });
});

app.listen(PORT, HOST, () => {
  console.log(`user-service listening on http://${HOST}:${PORT}`);
});
