import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4006);

const app = express();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'analytics-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/admin/analytics', (_req, res) => {
  res.json({
    newUsers: 1284,
    repeatBookings: 67,
    completionRate: 93,
    topCities: ['Mumbai', 'Pune', 'Bengaluru']
  });
});

app.get('/api/analytics', (_req, res) => {
  res.json({
    newUsers: 1284,
    repeatBookings: 67,
    completionRate: 93,
    topCities: ['Mumbai', 'Pune', 'Bengaluru']
  });
});

app.get('/api/analytics/operator', (_req, res) => {
  res.json({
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
  });
});

app.listen(PORT, HOST, () => {
  console.log(`analytics-service listening on http://${HOST}:${PORT}`);
});
