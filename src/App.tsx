import React, { useState, useEffect } from 'react';
import { Appointment, AppointmentStatus } from './types';
import { INITIAL_APPOINTMENTS } from './sampleData';

// Modular Components
import LandingView from './components/LandingView';
import StudentRequestForm from './components/StudentRequestForm';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import AppointmentsView from './components/AppointmentsView';
import ScheduleView from './components/ScheduleView';
import MessagesView from './components/MessagesView';

// Standardized local storage keys
const LOCAL_STORAGE_KEY_APT = 'appointment_maker_data';
const LOCAL_STORAGE_KEY_AUTH = 'appointment_maker_auth';

export default function App() {
  // 1. Core Stateful Data & Persistence
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_APT);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        console.error('Failed reading offline dataset', err);
      }
    }
    return INITIAL_APPOINTMENTS;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_AUTH);
    return saved === 'true';
  });

  // Simple state router synchronizing pathname and hash
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash;
    const path = window.location.pathname;
    
    if (hash === '#/request' || path === '/request') {
      return '/request';
    }
    if (hash === '#/dashboard' || path === '/dashboard') {
      return '/dashboard';
    }
    if (hash === '#/appointments' || path === '/appointments') {
      return '/appointments';
    }
    if (hash === '#/schedule' || path === '/schedule') {
      return '/schedule';
    }
    if (hash === '#/messages' || path === '/messages') {
      return '/messages';
    }
    return '/'; // Default Landing
  });

  const [selectedAptId, setSelectedAptId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_APT, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_AUTH, String(isLoggedIn));
  }, [isLoggedIn]);

  // Synchronize router state with window.location hash
  useEffect(() => {
    const handleLocationChange = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;

      if (hash === '#/request' || path === '/request') {
        setCurrentPath('/request');
      } else if (hash === '#/dashboard' || path === '/dashboard') {
        setCurrentPath('/dashboard');
      } else if (hash === '#/appointments' || path === '/appointments') {
        setCurrentPath('/appointments');
      } else if (hash === '#/schedule' || path === '/schedule') {
        setCurrentPath('/schedule');
      } else if (hash === '#/messages' || path === '/messages') {
        setCurrentPath('/messages');
      } else {
        setCurrentPath('/');
      }
    };

    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  // Update logic with window state
  const navigateTo = (path: string) => {
    setCurrentPath(path);
    window.location.hash = `#${path}`;
  };

  // Auth Guard Gatekeeper
  // Unauthenticated access to restricted pages routes back to landing
  useEffect(() => {
    const restrictedPaths = ['/dashboard', '/appointments', '/schedule', '/messages'];
    if (restrictedPaths.includes(currentPath) && !isLoggedIn) {
      navigateTo('/');
    }
  }, [currentPath, isLoggedIn]);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    navigateTo('/dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setSelectedAptId(null);
    navigateTo('/');
  };

  // 2. CORE MUTATION FLOWS
  // Flow 1 — Student submits request
  const handleAddAppointment = (newRequest: Omit<Appointment, 'id' | 'status' | 'presidentNote' | 'createdAt'>) => {
    const completeRequest: Appointment = {
      ...newRequest,
      id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      status: 'pending',
      presidentNote: '',
      createdAt: Date.now(),
    };
    setAppointments((prev) => [completeRequest, ...prev]);
  };

  // Flow 4 — President adds manual appointment (Bypasses student form)
  const handleAddManualAppointment = (manualRequest: Omit<Appointment, 'id' | 'status' | 'presidentNote' | 'createdAt'>) => {
    const completeRequest: Appointment = {
      ...manualRequest,
      id: `apt-manual-${Date.now()}`,
      status: 'approved', // Pre-approved bypass
      presidentNote: 'Manually scheduled by SRC President.',
      createdAt: Date.now(),
    };
    setAppointments((prev) => [completeRequest, ...prev]);
  };

  // Flow 2 & Status Changes
  const handleUpdateStatus = (id: string, newStatus: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
    );
  };

  const handleUpdateNote = (id: string, newNote: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, presidentNote: newNote } : apt))
    );
  };

  // Counter of pending requests for the sidebar badge
  const pendingCount = appointments.filter((a) => a.status === 'pending').length;

  // View Router Render Switch
  const renderMainContent = () => {
    switch (currentPath) {
      case '/':
        if (isLoggedIn) {
          // If authorized, landing page redirects immediately to dashboard
          return (
            <DashboardView
              appointments={appointments}
              onApprove={(id) => handleUpdateStatus(id, 'approved')}
              onDecline={(id) => handleUpdateStatus(id, 'declined')}
              onSelectAppointment={(id) => {
                setSelectedAptId(id);
                navigateTo('/appointments');
              }}
              onRequestManualAdd={() => navigateTo('/schedule')}
            />
          );
        }
        return (
          <LandingView
            onLoginSuccess={handleLoginSuccess}
            onNavigateToRequest={() => navigateTo('/request')}
          />
        );

      case '/request':
        return (
          <StudentRequestForm
            onAddAppointment={handleAddAppointment}
            onBackToLanding={() => navigateTo('/')}
          />
        );

      case '/dashboard':
        return (
          <DashboardView
            appointments={appointments}
            onApprove={(id) => handleUpdateStatus(id, 'approved')}
            onDecline={(id) => handleUpdateStatus(id, 'declined')}
            onSelectAppointment={(id) => {
              setSelectedAptId(id);
              navigateTo('/appointments');
            }}
            onRequestManualAdd={() => navigateTo('/schedule')}
          />
        );

      case '/appointments':
        return (
          <AppointmentsView
            appointments={appointments}
            selectedId={selectedAptId}
            onSelectID={setSelectedAptId}
            onUpdateStatus={handleUpdateStatus}
            onUpdateNote={handleUpdateNote}
            onAddAppointmentManually={() => navigateTo('/schedule')}
          />
        );

      case '/schedule':
        return (
          <ScheduleView
            appointments={appointments}
            onAddManualAppointment={handleAddManualAppointment}
          />
        );

      case '/messages':
        return (
          <MessagesView
            appointments={appointments}
            onUpdateNote={handleUpdateNote}
            selectedId={selectedAptId}
            onSelectID={setSelectedAptId}
          />
        );

      default:
        return (
          <LandingView
            onLoginSuccess={handleLoginSuccess}
            onNavigateToRequest={() => navigateTo('/request')}
          />
        );
    }
  };

  // If we are on public pages (Landing "/" with no session, or "/request" student form), we hide the sidebar!
  const hasSidebar = isLoggedIn && ['/dashboard', '/appointments', '/schedule', '/messages'].includes(currentPath);

  return (
    <div id="applet-root" className="min-h-screen bg-[#F5F7FA] text-slate-800 font-sans flex flex-col">
      {hasSidebar ? (
        <div className="flex-1 flex overflow-hidden">
          
          {/* Main Desktop Sidebar */}
          <div className="hidden md:block w-64 shrink-0">
            <Sidebar
              currentView={
                currentPath === '/dashboard'
                  ? 'dashboard'
                  : currentPath === '/appointments'
                  ? 'appointments'
                  : currentPath === '/schedule'
                  ? 'calendar'
                  : 'messages'
              }
              onViewChange={(view) => {
                const targetPath =
                  view === 'dashboard'
                    ? '/dashboard'
                    : view === 'appointments'
                    ? '/appointments'
                    : view === 'calendar'
                    ? '/schedule'
                    : '/messages';
                navigateTo(targetPath);
              }}
              pendingCount={pendingCount}
              onLogout={handleLogout}
            />
          </div>

          {/* Mobile responsive navigation header bar */}
          <div className="flex-1 flex flex-col min-w-0">
            <header className="md:hidden bg-[#0F2E42] text-white px-4 py-3 flex items-center justify-between shadow-md">
              <span className="font-bold text-sm tracking-wide text-white">AppointmentMaker</span>
              <button
                id="mobile-menu-hamburger"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1 px-2.5 bg-[#1B4F72] text-white rounded-lg text-xs font-bold"
              >
                {mobileMenuOpen ? 'Close Menu ↑' : 'Show Menu ☰'}
              </button>
            </header>

            {/* Mobile Navigation Dropdown List */}
            {mobileMenuOpen && (
              <nav className="md:hidden bg-[#0F2E42] text-white px-4 py-2 border-b border-[#1B4F72]/50 space-y-1">
                {[
                  { id: 'dashboard', label: 'Dashboard', path: '/dashboard' },
                  { id: 'appointments', label: `Appointments (${pendingCount})`, path: '/appointments' },
                  { id: 'schedule', label: 'Schedule / Calendar', path: '/schedule' },
                  { id: 'messages', label: 'Messages & Memos', path: '/messages' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigateTo(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left py-2 px-3 text-xs rounded-lg transition-colors cursor-pointer ${
                      currentPath === item.path ? 'bg-[#1B4F72] text-[#E8A020] font-bold' : 'text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full text-left py-2 px-3 text-xs rounded-lg text-rose-300 font-bold"
                >
                  Logout Session
                </button>
              </nav>
            )}

            {/* Scrolling Core Content Panel */}
            <main id="primary-executive-flow" className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-7xl mx-auto w-full">
              {renderMainContent()}
            </main>
          </div>
        </div>
      ) : (
        /* Standalone Landing Panel or Student Form */
        <div className="flex-1 w-full relative">
          {renderMainContent()}
        </div>
      )}
    </div>
  );
}
