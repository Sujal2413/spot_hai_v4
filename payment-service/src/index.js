import express from 'express';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4003);

const app = express();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: process.env.SERVICE_NAME || 'payment-service',
    port: PORT,
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

app.listen(PORT, HOST, () => {
  console.log(`payment-service listening on http://${HOST}:${PORT}`);
});
