import React, { useEffect, useRef, useState } from 'react';
import { Toaster } from 'sonner';
import { AppView, Booking } from './lib/types';
import { buildPathForView, navigateToPath, resolveRoute } from './lib/navigation';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/user/LoginPage';
import { SignupPage } from './pages/user/SignupPage';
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

type UserRole = 'user' | 'operator' | 'admin';

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('vertex-bkc');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('vertex-bkc-F1-0-0');
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>('user');
  const [isHydrating, setIsHydrating] = useState(true);

  const selectedLocationIdRef = useRef(selectedLocationId);
  const selectedBookingIdRef = useRef(selectedBookingId);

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
      const route = resolveRoute(window.location.pathname, window.location.search);

      if (route.locationId) {
        updateSelectedLocationId(route.locationId);
      }

      if (route.bookingId) {
        updateSelectedBookingId(route.bookingId);
      }

      // Keep protected demo routes reachable until cookie auth lands.
      if (route.requestedRole) {
        setIsAuthenticated(true);
        setUserRole(route.requestedRole);
      }

      setCurrentView(route.view);
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const isPublicView = (view: AppView) =>
    view === 'landing' ||
    view === 'user-login' ||
    view === 'user-signup' ||
    view === 'user-search' ||
    view === 'user-search-results' ||
    view === 'user-parking-detail' ||
    view === 'user-booking-confirm' ||
    view === 'user-qr-code' ||
    view === 'operator-register';

  const checkAccess = (view: AppView) => {
    if (!isAuthenticated && !isPublicView(view)) {
      return false;
    }

    if (
      (view === 'admin-dashboard' ||
        view === 'admin-services' ||
        view === 'admin-operators' ||
        view === 'admin-analytics') &&
      userRole !== 'admin'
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
      userRole !== 'operator' &&
      userRole !== 'admin'
    ) {
      return false;
    }

    return true;
  };

  const navigate = (view: AppView) => {
    if (!checkAccess(view)) {
      navigateToPath('/auth/login');
      setCurrentView('user-login');
      return;
    }

    const path = buildPathForView(view, {
      selectedLocationId: selectedLocationIdRef.current,
      selectedBookingId: selectedBookingIdRef.current
    });

    navigateToPath(path);
  };

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0114]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#FFC92C] border-t-transparent" />
      </div>
    );
  }

  const wrapPage = (pageName: string, content: React.ReactNode) => (
    <PageErrorBoundary pageName={pageName}>{content}</PageErrorBoundary>
  );

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return wrapPage('Landing', <LandingPage navigate={navigate} />);
      case 'user-login':
        return wrapPage(
          'Login',
          <LoginPage
            navigate={(view) => {
              setIsAuthenticated(true);
              if (view === 'admin-dashboard' || view === 'admin-services') {
                setUserRole('admin');
              } else if (view === 'operator-dashboard') {
                setUserRole('operator');
              } else {
                setUserRole('user');
              }
              navigate(view);
            }}
          />
        );
      case 'user-signup':
        return wrapPage(
          'Signup',
          <SignupPage
            navigate={(view) => {
              setIsAuthenticated(true);
              setUserRole('user');
              navigate(view);
            }}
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
                setIsAuthenticated(true);
                setUserRole('operator');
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
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1A0232',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff'
          },
          success: {
            style: {
              borderLeft: '4px solid #C9FF3F'
            }
          },
          error: {
            style: {
              borderLeft: '4px solid #FF4D6A'
            }
          },
          warning: {
            style: {
              borderLeft: '4px solid #FFC92C'
            }
          }
        }}
      />
    </div>
  );
}
