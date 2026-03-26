import { parkingLocations } from './mockData';
import { findSeededLotByIdOrSlug } from './seededRouteData';
import { AppView } from './types';

export type AppRole = 'user' | 'operator' | 'admin';

export interface RouteMatch {
  view: AppView;
  locationId?: string;
  bookingId?: string;
  verificationSessionId?: string;
  requestedRole?: AppRole;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveLocationIdFromSlug(slug: string) {
  const seededMatch = findSeededLotByIdOrSlug(slug);
  if (seededMatch) {
    return seededMatch.id;
  }

  const mockMatch = parkingLocations.find(
    (location) => location.id === slug || slugify(location.name) === slug
  );

  return mockMatch?.id;
}

function resolveLocationSlug(locationId: string) {
  const seededMatch = findSeededLotByIdOrSlug(locationId);
  if (seededMatch) {
    return seededMatch.slug;
  }

  const mockMatch = parkingLocations.find((location) => location.id === locationId);
  return mockMatch ? slugify(mockMatch.name) : 'vertex-bkc';
}

export function resolveRoute(pathname: string, search: string): RouteMatch {
  const params = new URLSearchParams(search);

  if (pathname === '/') {
    return { view: 'landing' };
  }

  if (pathname === '/find-parking') {
    return { view: 'user-search' };
  }

  if (pathname === '/search') {
    return { view: 'user-search-results' };
  }

  if (pathname === '/dashboard/driver') {
    return { view: 'driver-dashboard', requestedRole: 'user' };
  }

  if (pathname === '/auth/login') {
    return { view: 'user-login' };
  }

  if (pathname === '/auth/signup') {
    return { view: 'user-signup' };
  }

  if (pathname === '/auth/verify') {
    return {
      view: 'user-verify',
      verificationSessionId: params.get('session') || undefined
    };
  }

  if (pathname === '/404') {
    return { view: 'not-found' };
  }

  if (pathname === '/500') {
    return { view: 'server-error' };
  }

  if (pathname === '/profile') {
    return { view: 'user-profile' };
  }

  if (pathname === '/profile/bookings') {
    return { view: 'user-booking-history' };
  }

  if (pathname === '/operator/register') {
    return { view: 'operator-register' };
  }

  if (pathname === '/dashboard/operator') {
    return { view: 'operator-dashboard', requestedRole: 'operator' };
  }

  if (pathname === '/dashboard/operator/lots') {
    return { view: 'operator-lots', requestedRole: 'operator' };
  }

  if (pathname === '/dashboard/operator/pricing') {
    return { view: 'operator-pricing', requestedRole: 'operator' };
  }

  if (pathname === '/dashboard/operator/reports') {
    return { view: 'operator-reports', requestedRole: 'operator' };
  }

  if (pathname === '/dashboard/admin') {
    return { view: 'admin-dashboard', requestedRole: 'admin' };
  }

  if (pathname === '/dashboard/admin/services') {
    return { view: 'admin-services', requestedRole: 'admin' };
  }

  if (pathname === '/dashboard/admin/operators') {
    return { view: 'admin-operators', requestedRole: 'admin' };
  }

  if (pathname === '/dashboard/admin/analytics') {
    return { view: 'admin-analytics', requestedRole: 'admin' };
  }

  if (pathname === '/booking') {
    return {
      view: 'user-booking-confirm',
      locationId: params.get('lot') || 'vertex-bkc'
    };
  }

  if (pathname === '/booking/confirm') {
    return {
      view: 'user-qr-code',
      bookingId: params.get('booking') || undefined
    };
  }

  if (pathname.startsWith('/parking/')) {
    const slug = pathname.replace('/parking/', '').trim();
    const locationId = resolveLocationIdFromSlug(slug);
    return locationId
      ? { view: 'user-parking-detail', locationId }
      : { view: 'not-found' };
  }

  return { view: 'not-found' };
}

export function buildPathForView(
  view: AppView,
  context: {
    selectedLocationId?: string;
    selectedBookingId?: string;
    verificationSessionId?: string;
  } = {}
) {
  switch (view) {
    case 'landing':
      return '/';
    case 'user-login':
      return '/auth/login';
    case 'user-signup':
      return '/auth/signup';
    case 'user-verify':
      return context.verificationSessionId
        ? `/auth/verify?session=${encodeURIComponent(context.verificationSessionId)}`
        : '/auth/verify';
    case 'user-search':
      return '/find-parking';
    case 'user-search-results':
      return '/search';
    case 'driver-dashboard':
      return '/dashboard/driver';
    case 'user-parking-detail':
      return `/parking/${resolveLocationSlug(context.selectedLocationId || 'vertex-bkc')}`;
    case 'user-booking-confirm':
      return `/booking?lot=${context.selectedLocationId || 'vertex-bkc'}`;
    case 'user-qr-code':
      return context.selectedBookingId
        ? `/booking/confirm?booking=${context.selectedBookingId}`
        : '/booking/confirm';
    case 'user-booking-history':
      return '/profile/bookings';
    case 'user-profile':
      return '/profile';
    case 'operator-register':
      return '/operator/register';
    case 'operator-dashboard':
      return '/dashboard/operator';
    case 'operator-lots':
      return '/dashboard/operator/lots';
    case 'operator-pricing':
      return '/dashboard/operator/pricing';
    case 'operator-reports':
      return '/dashboard/operator/reports';
    case 'admin-dashboard':
      return '/dashboard/admin';
    case 'admin-services':
      return '/dashboard/admin/services';
    case 'admin-operators':
      return '/dashboard/admin/operators';
    case 'admin-analytics':
      return '/dashboard/admin/analytics';
    case 'not-found':
      return '/404';
    case 'server-error':
      return '/500';
    default:
      return '/';
  }
}

export function navigateToPath(path: string) {
  if (typeof window === 'undefined') {
    return;
  }

  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function buildParkingPath(locationId: string) {
  return `/parking/${resolveLocationSlug(locationId)}`;
}
