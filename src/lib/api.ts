import { getStoredAccessToken } from './auth';

type RuntimeProcess = {
  env?: Record<string, string | undefined>;
};

const LOCAL_GATEWAY_HOST = '127.0.0.1';
const GATEWAY_PORT = '3000';

const runtimeProcess =
  typeof globalThis !== 'undefined'
    ? (
        globalThis as typeof globalThis & {
          process?: RuntimeProcess;
        }
      ).process
    : undefined;

const configuredApiBase =
  import.meta.env.VITE_API_URL?.trim() ||
  runtimeProcess?.env?.NEXT_PUBLIC_API_URL?.trim();

function resolveTunnelHost(hostname: string) {
  return hostname.replace(/-(5173|3001)(?=\.)/, `-${GATEWAY_PORT}`);
}

function resolveBrowserApiBase(location: Location) {
  const isLocalHost =
    location.hostname === 'localhost' || location.hostname === LOCAL_GATEWAY_HOST;
  const resolvedHost = isLocalHost
    ? LOCAL_GATEWAY_HOST
    : resolveTunnelHost(location.hostname);

  if (!isLocalHost && resolvedHost !== location.hostname) {
    return `${location.protocol}//${resolvedHost}`;
  }

  return `${location.protocol}//${resolvedHost}:${GATEWAY_PORT}`;
}

export const API_BASE =
  configuredApiBase ||
  (typeof window !== 'undefined'
    ? resolveBrowserApiBase(window.location)
    : `http://${LOCAL_GATEWAY_HOST}:${GATEWAY_PORT}`);

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
}

export function apiFetch(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  const accessToken = getStoredAccessToken();

  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const requestUrl = buildApiUrl(path);

  return fetch(requestUrl, {
    credentials: 'include',
    ...options,
    headers
  }).catch((error) => {
    const message =
      API_BASE === `http://${LOCAL_GATEWAY_HOST}:${GATEWAY_PORT}`
        ? 'Unable to reach the SpotHai gateway at http://127.0.0.1:3000. Start the gateway, user-service, and notification-service, then try again.'
        : `Unable to reach the API at ${requestUrl}.`;

    const wrappedError = new Error(message);
    (wrappedError as Error & { cause?: unknown }).cause = error;
    throw wrappedError;
  });
}
