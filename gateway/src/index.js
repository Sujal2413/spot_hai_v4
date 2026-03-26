import cors from 'cors';
import express from 'express';

const app = express();
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 3000);

const SERVICES = {
  'user-service': process.env.USER_SERVICE_URL || 'http://127.0.0.1:4001',
  'booking-service': process.env.BOOKING_SERVICE_URL || 'http://127.0.0.1:4002',
  'payment-service': process.env.PAYMENT_SERVICE_URL || 'http://127.0.0.1:4003',
  'operator-service': process.env.OPERATOR_SERVICE_URL || 'http://127.0.0.1:4004',
  'notification-service':
    process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:4005',
  'analytics-service': process.env.ANALYTICS_SERVICE_URL || 'http://127.0.0.1:4006',
  'pricing-service': process.env.PRICING_SERVICE_URL || 'http://127.0.0.1:4007',
  'admin-service': process.env.ADMIN_SERVICE_URL || 'http://127.0.0.1:4008'
};

const serviceStatus = Object.fromEntries(
  Object.entries(SERVICES).map(([name, url]) => [
    name,
    {
      name,
      port: Number(new URL(url).port),
      healthy: false,
      status: 'unknown',
      lastChecked: null
    }
  ])
);

app.use(
  cors({
    credentials: true,
    origin: (_origin, callback) => callback(null, true)
  })
);
app.use(express.json());

async function proxyRequest(req, res, next, targetBaseUrl) {
  try {
    const headers = new Headers();

    for (const [key, value] of Object.entries(req.headers)) {
      if (
        value === undefined ||
        key === 'host' ||
        key === 'connection' ||
        key === 'content-length'
      ) {
        continue;
      }

      headers.set(key, Array.isArray(value) ? value.join(',') : value);
    }

    const response = await fetch(`${targetBaseUrl}${req.originalUrl}`, {
      method: req.method,
      headers,
      body:
        req.method === 'GET' || req.method === 'HEAD'
          ? undefined
          : JSON.stringify(req.body)
    });
    const payload = await response.text();
    const contentType = response.headers.get('content-type');

    if (contentType) {
      res.setHeader('content-type', contentType);
    }

    res.status(response.status).send(payload);
  } catch (error) {
    next(error);
  }
}

function proxy(targetBaseUrl) {
  return (req, res, next) => {
    proxyRequest(req, res, next, targetBaseUrl);
  };
}

function guard(serviceName) {
  return (_req, res, next) => {
    const status = serviceStatus[serviceName];
    if (status?.status === 'offline') {
      res.status(503).json({
        error: 'service_unavailable',
        message: `${serviceName} is currently unavailable.`
      });
      return;
    }

    next();
  };
}

async function refreshServiceStatus() {
  await Promise.all(
    Object.entries(SERVICES).map(async ([name, url]) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);

      try {
        const response = await fetch(`${url}/health`, {
          signal: controller.signal
        });

        serviceStatus[name] = {
          name,
          port: Number(new URL(url).port),
          healthy: response.ok,
          status: response.ok ? 'healthy' : 'offline',
          lastChecked: new Date().toISOString()
        };
      } catch (_error) {
        serviceStatus[name] = {
          name,
          port: Number(new URL(url).port),
          healthy: false,
          status: 'offline',
          lastChecked: new Date().toISOString()
        };
      } finally {
        clearTimeout(timeout);
      }
    })
  );
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.get('/api/gateway/status', (_req, res) => {
  res.json(serviceStatus);
});

app.use('/api/auth', guard('user-service'), proxy(SERVICES['user-service']));
app.use('/api/user/dashboard', guard('user-service'), proxy(SERVICES['user-service']));
app.use('/api/bookings', guard('booking-service'), proxy(SERVICES['booking-service']));
app.use('/api/operator/lots', guard('operator-service'), proxy(SERVICES['operator-service']));
app.use(
  '/api/operator/register',
  guard('operator-service'),
  proxy(SERVICES['operator-service'])
);
app.use(
  '/api/operator/dashboard',
  guard('operator-service'),
  proxy(SERVICES['operator-service'])
);
app.use('/api/admin/overview', guard('admin-service'), proxy(SERVICES['admin-service']));
app.use('/api/admin/operators', guard('admin-service'), proxy(SERVICES['admin-service']));
app.use(
  '/api/admin/analytics',
  guard('analytics-service'),
  proxy(SERVICES['analytics-service'])
);
app.use('/api/pricing', guard('pricing-service'), proxy(SERVICES['pricing-service']));
app.use('/api/analytics', guard('analytics-service'), proxy(SERVICES['analytics-service']));
app.use(
  '/api/notifications',
  guard('notification-service'),
  proxy(SERVICES['notification-service'])
);

app.use((error, _req, res, _next) => {
  console.error('[gateway] proxy failed', error);
  res.status(502).json({
    error: 'bad_gateway',
    message: 'Upstream service is currently unavailable.'
  });
});

await refreshServiceStatus();
setInterval(refreshServiceStatus, 10000);

app.listen(PORT, HOST, () => {
  console.log(`SpotHai gateway listening on http://${HOST}:${PORT}`);
});
