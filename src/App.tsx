import React, { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { AppView } from './lib/types';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/user/LoginPage';
import { SignupPage } from './pages/user/SignupPage';
import { SearchPage } from './pages/user/SearchPage';
import { ParkingDetailPage } from './pages/user/ParkingDetailPage';
import { BookingConfirmPage } from './pages/user/BookingConfirmPage';
import { QRCodePage } from './pages/user/QRCodePage';
import { BookingHistoryPage } from './pages/user/BookingHistoryPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { OperatorRegisterPage } from './pages/operator/OperatorRegisterPage';
import { ParkingSetupPage } from './pages/operator/ParkingSetupPage';
import { LayoutBuilderPage } from './pages/operator/LayoutBuilderPage';
import { OperatorDashboardPage } from './pages/operator/OperatorDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
export function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default true for demo
  const [userRole, setUserRole] = useState<'user' | 'operator' | 'admin'>(
    'user'
  ); // Default user for demo
  const [isHydrating, setIsHydrating] = useState(true);
  // Simulate session hydration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsHydrating(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);
  // Auth Guard HOC logic
  const checkAccess = (view: AppView) => {
    if (
    !isAuthenticated &&
    view !== 'landing' &&
    view !== 'user-login' &&
    view !== 'user-signup' &&
    view !== 'operator-register')
    {
      return false;
    }
    if (view.startsWith('admin-') && userRole !== 'admin') return false;
    if (
    view.startsWith('operator-') &&
    view !== 'operator-register' &&
    userRole !== 'operator' &&
    userRole !== 'admin')

    return false;
    return true;
  };
  const navigate = (view: AppView) => {
    if (checkAccess(view)) {
      setCurrentView(view);
    } else {
      setCurrentView('forbidden-403');
    }
  };
  if (isHydrating) {
    return (
      <div className="min-h-screen bg-[#0B0114] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FFC92C] border-t-transparent rounded-full animate-spin"></div>
      </div>);

  }
  // Simple router
  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage navigate={navigate} />;
      case 'user-login':
        return (
          <LoginPage
            navigate={(v) => {
              setIsAuthenticated(true);
              // Detect role from destination
              if (v === 'admin-dashboard') setUserRole('admin');else
              if (v === 'operator-dashboard') setUserRole('operator');else
              setUserRole('user');
              setCurrentView(v);
            }} />);


      case 'user-signup':
        return (
          <SignupPage
            navigate={(v) => {
              setIsAuthenticated(true);
              setUserRole('user');
              navigate(v);
            }} />);


      case 'user-search':
        return (
          <SearchPage
            navigate={navigate}
            onSelectLocation={(id) => setSelectedLocationId(id)} />);


      case 'user-parking-detail':
        return (
          <ParkingDetailPage
            navigate={navigate}
            locationId={selectedLocationId || 'loc-1'}
            onSelectSlot={(id) => setSelectedSlotId(id)} />);


      case 'user-booking-confirm':
        return (
          <BookingConfirmPage
            navigate={navigate}
            locationId={selectedLocationId || 'loc-1'}
            slotId={selectedSlotId || 'loc-1-F1-0-0'}
            onConfirm={(id) => setSelectedBookingId(id)} />);


      case 'user-qr-code':
        return (
          <QRCodePage
            navigate={navigate}
            bookingId={selectedBookingId || 'BK-001'} />);


      case 'user-booking-history':
        return (
          <BookingHistoryPage
            navigate={navigate}
            onViewQR={(id) => {
              setSelectedBookingId(id);
              navigate('user-qr-code');
            }} />);


      case 'user-profile':
        return <ProfilePage navigate={navigate} />;
      case 'operator-register':
        return <OperatorRegisterPage navigate={navigate} />;
      case 'operator-setup':
        return <ParkingSetupPage navigate={navigate} />;
      case 'operator-layout-builder':
        return <LayoutBuilderPage navigate={navigate} />;
      case 'operator-dashboard':
        return <OperatorDashboardPage navigate={navigate} />;
      case 'admin-dashboard':
        return <AdminDashboardPage navigate={navigate} />;
      case 'forbidden-403':
        return <ForbiddenPage navigate={navigate} />;
      // Fallback for any unimplemented views
      case 'admin-verification':
      case 'admin-users':
      case 'admin-bookings':
        return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0114] p-4">
            <h2 className="text-2xl font-bold text-white mb-4 font-heading">
              {currentView.
              replace('admin-', '').
              replace('-', ' ').
              replace(/\b\w/g, (l) => l.toUpperCase())}
            </h2>
            <p className="text-[#94A3B8] mb-8">
              This view is integrated into the Admin Dashboard.
            </p>
            <button
              onClick={() => navigate('admin-dashboard')}
              className="px-6 py-3 bg-[#FFC92C] text-[#0B0114] font-bold rounded-xl hover:bg-[#FFD54F] transition-colors">

              Go to Admin Dashboard
            </button>
          </div>);

      default:
        return <LandingPage navigate={navigate} />;
    }
  };
  return (
    <div className="w-full min-h-screen bg-[#0B0114]">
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
        }} />

    </div>);

}