import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import {
  type AuthRole,
  type AuthState,
  type AuthenticatedAuthState,
  type AuthenticatedResponse,
  type OtpChallengeResponse,
  createAnonymousAuthState,
  createPendingVerificationState,
  isAuthenticatedState,
  isPendingVerificationState,
  readStoredAuthState,
  writeStoredAuthState
} from './lib/auth';
import { AppView, Booking } from './lib/types';
import { buildPathForView, navigateToPath, resolveRoute } from './lib/navigation';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/user/LoginPage';
import { SignupPage } from './pages/user/SignupPage';
import { VerifyOtpPage } from './pages/user/VerifyOtpPage';
import { DriverDashboardPage } from './pages/user/DriverDashboardPage';
import { FindParkingPage } from './pages/user/FindParkingPage';
import { SearchResultsPage } from './pages/user/SearchResultsPage';
import { ParkingDetailPage } from './pages/user/ParkingDetailPage';
import { BookingConfirmPage } from './pages/user/BookingConfirmPage';
import { QRCodePage } from './pages/user/QRCodePage';
import { BookingHistoryPage } from './pages/user/BookingHistoryPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { OperatorRegisterPage } from './pages/operator/OperatorRegisterPage';
import { ParkingSetupPage } from './pages/operator/ParkingSetupPage';
import { LayoutBuilderPage } from './pages/operator/LayoutBuilderPage';
import { OperatorHomeDashboardPage } from './pages/operator/OperatorHomeDashboardPage';
import { OperatorLotsPage } from './pages/operator/OperatorLotsPage';
import { OperatorPricingPage } from './pages/operator/OperatorPricingPage';
import { OperatorReportsPage } from './pages/operator/OperatorReportsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminOperatorsPage } from './pages/admin/AdminOperatorsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { NotFoundPage } from './pages/NotFoundPage';
import { ServerErrorPage } from './pages/ServerErrorPage';
import { ForbiddenPage } from './pages/ForbiddenPage';

function isPublicView(view: AppView) {
  return (
    view === 'landing' ||
    view === 'user-login' ||
    view === 'user-signup' ||
    view === 'user-search' ||
    view === 'user-search-results' ||
    view === 'user-parking-detail' ||
    view === 'user-booking-confirm' ||
    view === 'user-qr-code' ||
    view === 'operator-register'
  );
}

function canAccessView(view: AppView, nextAuthState: AuthState) {
  if (isPendingVerificationState(nextAuthState)) {
    return view === 'user-verify';
  }

  if (view === 'user-verify') {
    return false;
  }

  if (!isAuthenticatedState(nextAuthState)) {
    return isPublicView(view);
  }

  if (
    (view === 'admin-dashboard' ||
      view === 'admin-services' ||
      view === 'admin-operators' ||
      view === 'admin-analytics') &&
    nextAuthState.role !== 'admin'
  ) {
    return false;
  }

  if (
    (view === 'operator-dashboard' ||
      view === 'operator-lots' ||
      view === 'operator-pricing' ||
      view === 'operator-reports' ||
      view === 'operator-setup' ||
      view === 'operator-layout-builder') &&
    nextAuthState.role !== 'operator' &&
    nextAuthState.role !== 'admin'
  ) {
    return false;
  }

  return true;
}

function createDemoAuthenticatedState(role: AuthRole): AuthenticatedAuthState {
  const now = Date.now();

  return {
    status: 'authenticated',
    role,
    user: {
      id: `demo-${role}`,
      name: role === 'operator' ? 'Operator Demo' : 'Admin Demo',
      email: `${role}@spothai.local`,
      phone: '',
      vehicleNumber: '',
      role
    },
    accessToken: `demo-${role}-access-token`,
    refreshToken: `demo-${role}-refresh-token`,
    accessTokenExpiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    refreshTokenExpiresAt: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString()
  };
}

function defaultDestinationForRole(role: AuthRole) {
  switch (role) {
    case 'admin':
      return 'admin-dashboard';
    case 'operator':
      return 'operator-dashboard';
    default:
      return 'driver-dashboard';
  }
}

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('vertex-bkc');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('vertex-bkc-F1-0-0');
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [authState, setAuthState] = useState<AuthState>(() => readStoredAuthState());
  const [isHydrating, setIsHydrating] = useState(true);

  const selectedLocationIdRef = useRef(selectedLocationId);
  const selectedBookingIdRef = useRef(selectedBookingId);

  const persistAuthState = (nextState: AuthState) => {
    setAuthState(nextState);
    writeStoredAuthState(nextState);
  };

  const updateSelectedLocationId = (locationId: string) => {
    selectedLocationIdRef.current = locationId;
    setSelectedLocationId(locationId);
  };

  const updateSelectedBookingId = (bookingId: string) => {
    selectedBookingIdRef.current = bookingId;
    setSelectedBookingId(bookingId);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsHydrating(false);
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      const nextAuthState = readStoredAuthState();
      setAuthState(nextAuthState);

      const route = resolveRoute(window.location.pathname, window.location.search);

      if (route.locationId) {
        updateSelectedLocationId(route.locationId);
      }

      if (route.bookingId) {
        updateSelectedBookingId(route.bookingId);
      }

      if (isPendingVerificationState(nextAuthState)) {
        if (route.view !== 'user-verify') {
          navigateToPath(
            buildPathForView('user-verify', {
              verificationSessionId: nextAuthState.sessionId
            })
          );
          return;
        }

        setCurrentView('user-verify');
        return;
      }

      if (route.view === 'user-verify') {
        navigateToPath('/auth/login');
        return;
      }

      if (!canAccessView(route.view, nextAuthState)) {
        if (isAuthenticatedState(nextAuthState)) {
          setCurrentView('forbidden-403');
          return;
        }

        navigateToPath('/auth/login');
        return;
      }

      setCurrentView(route.view);
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('storage', syncRoute);

    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('storage', syncRoute);
    };
  }, []);

  const navigate = (view: AppView) => {
    if (isPendingVerificationState(authState) && view !== 'user-verify') {
      navigateToPath(
        buildPathForView('user-verify', {
          verificationSessionId: authState.sessionId
        })
      );
      return;
    }

    if (!canAccessView(view, authState)) {
      if (isAuthenticatedState(authState)) {
        setCurrentView('forbidden-403');
        return;
      }

      navigateToPath('/auth/login');
      return;
    }

    const path = buildPathForView(view, {
      selectedLocationId: selectedLocationIdRef.current,
      selectedBookingId: selectedBookingIdRef.current
    });

    navigateToPath(path);
  };

  const handleOtpChallenge = (
    challenge: OtpChallengeResponse,
    destinationView: AppView
  ) => {
    const pendingState = createPendingVerificationState(challenge, destinationView);
    persistAuthState(pendingState);
    navigateToPath(
      buildPathForView('user-verify', {
        verificationSessionId: challenge.sessionId
      })
    );
  };

  const handleOtpChallengeUpdate = (challenge: OtpChallengeResponse) => {
    if (!isPendingVerificationState(authState)) {
      return;
    }

    persistAuthState(
      createPendingVerificationState(challenge, authState.destinationView)
    );
  };

  const clearPendingVerification = () => {
    persistAuthState(createAnonymousAuthState());
    navigateToPath('/auth/login');
  };

  const handleVerified = (response: AuthenticatedResponse) => {
    const destination = isPendingVerificationState(authState)
      ? authState.destinationView
      : defaultDestinationForRole(response.role);

    persistAuthState(response);
    navigateToPath(
      buildPathForView(destination, {
        selectedLocationId: selectedLocationIdRef.current,
        selectedBookingId: selectedBookingIdRef.current
      })
    );
  };

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0114]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#FFC92C] border-t-transparent" />
      </div>
    );
  }

  const wrapPage = (pageName: string, content: ReactNode) => (
    <PageErrorBoundary pageName={pageName}>{content}</PageErrorBoundary>
  );

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return wrapPage('Landing', <LandingPage navigate={navigate} />);
      case 'user-login':
        return wrapPage(
          'Login',
          <LoginPage navigate={navigate} onAuthenticated={handleVerified} />
        );
      case 'user-signup':
        return wrapPage(
          'Signup',
          <SignupPage navigate={navigate} onOtpChallenge={handleOtpChallenge} />
        );
      case 'user-verify':
        if (!isPendingVerificationState(authState)) {
          return wrapPage(
            'Login',
            <LoginPage navigate={navigate} onAuthenticated={handleVerified} />
          );
        }

        return wrapPage(
          'Verify OTP',
          <VerifyOtpPage
            navigate={navigate}
            pendingSession={authState}
            onVerified={handleVerified}
            onSessionUpdated={handleOtpChallengeUpdate}
            onExitVerification={clearPendingVerification}
          />
        );
      case 'driver-dashboard':
        return wrapPage('Driver Dashboard', <DriverDashboardPage />);
      case 'user-search':
        return wrapPage(
          'Find Parking',
          <FindParkingPage
            navigate={navigate}
            onSelectLocation={updateSelectedLocationId}
          />
        );
      case 'user-search-results':
        return wrapPage(
          'Search Results',
          <SearchResultsPage
            navigate={navigate}
            onSelectLocation={updateSelectedLocationId}
          />
        );
      case 'user-parking-detail':
        return wrapPage(
          'Parking Detail',
          <ParkingDetailPage
            navigate={navigate}
            locationId={selectedLocationId || 'vertex-bkc'}
            onSelectSlot={setSelectedSlotId}
          />
        );
      case 'user-booking-confirm':
        return wrapPage(
          'Booking',
          <BookingConfirmPage
            navigate={navigate}
            locationId={selectedLocationId || 'vertex-bkc'}
            slotId={selectedSlotId || `${selectedLocationId || 'vertex-bkc'}-F1-0-0`}
            onConfirm={(booking) => {
              updateSelectedBookingId(booking.id);
              setSelectedBooking(booking);
            }}
          />
        );
      case 'user-qr-code':
        return wrapPage(
          'Booking Confirmation',
          <QRCodePage
            navigate={navigate}
            bookingId={selectedBookingId || 'BK-001'}
            booking={selectedBooking || undefined}
          />
        );
      case 'user-booking-history':
        return wrapPage(
          'Booking History',
          <BookingHistoryPage
            navigate={navigate}
            onViewQR={(bookingId) => {
              updateSelectedBookingId(bookingId);
              setSelectedBooking(null);
              navigate('user-qr-code');
            }}
          />
        );
      case 'user-profile':
        return wrapPage('Profile', <ProfilePage navigate={navigate} />);
      case 'operator-register':
        return wrapPage(
          'Operator Register',
          <OperatorRegisterPage
            navigate={(view) => {
              if (view === 'operator-dashboard' || view === 'operator-setup') {
                persistAuthState(createDemoAuthenticatedState('operator'));
              }

              navigate(view);
            }}
          />
        );
      case 'operator-setup':
        return wrapPage('Parking Setup', <ParkingSetupPage navigate={navigate} />);
      case 'operator-layout-builder':
        return wrapPage('Layout Builder', <LayoutBuilderPage navigate={navigate} />);
      case 'operator-dashboard':
        return wrapPage(
          'Operator Dashboard',
          <OperatorHomeDashboardPage navigate={navigate} />
        );
      case 'operator-lots':
        return wrapPage('Operator Lots', <OperatorLotsPage />);
      case 'operator-pricing':
        return wrapPage('Operator Pricing', <OperatorPricingPage />);
      case 'operator-reports':
        return wrapPage('Operator Reports', <OperatorReportsPage />);
      case 'admin-dashboard':
        return wrapPage('Admin Dashboard', <AdminDashboardPage navigate={navigate} />);
      case 'admin-services':
        return wrapPage('Admin Services', <AdminServicesPage />);
      case 'admin-operators':
        return wrapPage('Admin Operators', <AdminOperatorsPage />);
      case 'admin-analytics':
        return wrapPage('Admin Analytics', <AdminAnalyticsPage />);
      case 'not-found':
        return wrapPage('404', <NotFoundPage navigate={navigate} />);
      case 'server-error':
        return wrapPage('500', <ServerErrorPage navigate={navigate} />);
      case 'forbidden-403':
        return wrapPage('Forbidden', <ForbiddenPage navigate={navigate} />);
      case 'admin-verification':
      case 'admin-users':
      case 'admin-bookings':
      default:
        return wrapPage('404', <NotFoundPage navigate={navigate} />);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0114]">
      {renderView()}
      <Toaster
        richColors
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1A0232',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff'
          }
        }}
      />
    </div>
  );
}
