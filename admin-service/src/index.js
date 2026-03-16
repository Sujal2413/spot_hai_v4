import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4008);

const app = express();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'admin-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/admin/overview', (_req, res) => {
  res.json({
    totalSites: 18,
    liveBays: 313,
    networkOccupancy: 64,
    grossBookingValue: 1840000,
    operators: [
      { name: 'ParkCorp Mumbai', lots: 4, status: 'active' },
      { name: 'AeroHubs Ltd', lots: 2, status: 'active' },
      { name: 'Lakefront Group', lots: 1, status: 'pending' }
    ]
  });
});

app.get('/api/admin/operators', (_req, res) => {
  res.json([
    { name: 'ParkCorp Mumbai', lots: 4, status: 'active' },
    { name: 'AeroHubs Ltd', lots: 2, status: 'active' },
    { name: 'Lakefront Group', lots: 1, status: 'pending' }
  ]);
});

app.listen(PORT, HOST, () => {
  console.log(`admin-service listening on http://${HOST}:${PORT}`);
});
