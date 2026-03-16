import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4007);

const app = express();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'pricing-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/pricing', (_req, res) => {
  res.json([
    { id: 'weekday-core', label: 'Weekday Core', price: 120, active: true },
    { id: 'airport-premium', label: 'Airport Premium', price: 160, active: true },
    { id: 'night-owl', label: 'Night Owl', price: 90, active: false }
  ]);
});

app.listen(PORT, HOST, () => {
  console.log(`pricing-service listening on http://${HOST}:${PORT}`);
});
