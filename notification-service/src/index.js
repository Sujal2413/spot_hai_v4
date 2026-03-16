import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4005);

const app = express();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'notification-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.get('/api/notifications', (_req, res) => {
  res.json([
    { id: 'note-1', type: 'warning', message: '2 overstays require review.' },
    { id: 'note-2', type: 'info', message: 'Airport deck pricing changes go live at 6 PM.' }
  ]);
});

app.listen(PORT, HOST, () => {
  console.log(`notification-service listening on http://${HOST}:${PORT}`);
});
