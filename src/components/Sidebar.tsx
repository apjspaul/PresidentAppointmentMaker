import React from 'react';
import { LayoutDashboard, Calendar, ClipboardList, MessageSquare, LogOut, GraduationCap } from 'lucide-react';

interface SidebarProps {
  currentView: 'dashboard' | 'appointments' | 'calendar' | 'messages';
  onViewChange: (view: 'dashboard' | 'appointments' | 'calendar' | 'messages') => void;
  pendingCount: number;
  onLogout: () => void;
}

export default function Sidebar({ currentView, onViewChange, pendingCount, onLogout }: SidebarProps) {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: ClipboardList,
      badge: pendingCount > 0 ? pendingCount : null,
      badgeColor: 'bg-indigo-600',
    },
    {
      id: 'calendar',
      label: 'Schedule / Calendar',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'messages',
      label: 'Messages & Notes',
      icon: MessageSquare,
      badge: null,
    },
  ] as const;

  return (
    <aside
      id="app-sidebar"
      className="w-64 bg-[#0F2E42] text-white flex flex-col justify-between h-screen fixed top-0 left-0 z-20 shadow-xl border-r border-[#1B4F72]/30 font-sans"
    >
      <div>
        {/* Brand/Logo Area */}
        <div className="p-6 border-b border-[#1B4F72]/40 flex items-center gap-3">
          <div className="p-1.5 bg-[#1B4F72] rounded-lg text-[#E8A020]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide text-white">AppointmentMaker</h2>
            <p className="text-[10px] text-slate-400 font-medium font-mono">SRC PRESIDENT PORTAL</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-150 text-left text-sm font-medium cursor-pointer ${
                  isActive
                    ? 'bg-[#1B4F72] text-white shadow-md border-l-4 border-l-[#E8A020]'
                    : 'text-slate-300 hover:bg-[#1B4F72]/40 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`h-5 w-5 ${isActive ? 'text-[#E8A020]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span className="bg-rose-500 text-white text-[11px] px-2 py-0.5 rounded-full font-bold shadow-sm">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="p-4 border-t border-[#1B4F72]/40 space-y-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="h-10 w-10 bg-slate-200 border border-slate-300 rounded-full flex items-center justify-center text-[#1B4F72] font-semibold text-sm">
            SRC
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-semibold text-slate-100 truncate" title="ALLEN PAUL JUSTINUS SITU">ALLEN PAUL JUSTINUS SITU</h4>
            <span className="text-[10px] text-[#E8A020] font-sans font-medium uppercase tracking-wider">
              SRC President
            </span>
          </div>
        </div>

        <button
          id="logout-btn"
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-100 hover:bg-rose-900/10 rounded-xl transition-colors text-left cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out Admin Room</span>
        </button>
      </div>
    </aside>
  );
}
