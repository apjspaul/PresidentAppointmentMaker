import React from 'react';
import { motion } from 'motion/react';
import { Appointment, AppointmentType, AppointmentStatus } from '../types';
import { Calendar, Users, Clock, CheckCircle, AlertCircle, MapPin, UserCheck, ArrowRight, UserPlus, FileQuestion } from 'lucide-react';

interface DashboardViewProps {
  appointments: Appointment[];
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
  onSelectAppointment: (id: string) => void;
  onRequestManualAdd: () => void;
}

// Fixed target date for the prototype context
const REFERENCE_TODAY = '2026-05-22';

export default function DashboardView({
  appointments,
  onApprove,
  onDecline,
  onSelectAppointment,
  onRequestManualAdd,
}: DashboardViewProps) {
  // 1. KPI Calculations
  // Today's Appointments (Approved only, on May 22, 2026)
  const todayAppointments = appointments.filter(
    (a) => a.preferredDate === REFERENCE_TODAY && a.status === 'approved'
  );
  
  // Pending Requests (All statuses that are pending)
  const pendingRequests = appointments.filter((a) => a.status === 'pending');
  const pendingCount = pendingRequests.length;

  // This Week Total (E.g. calendar week from 2026-05-18 to 2026-05-24)
  const thisWeekAppointments = appointments.filter((a) => {
    const dateStr = a.preferredDate;
    return dateStr >= '2026-05-18' && dateStr <= '2026-05-24';
  });

  // Completed This Semester
  const completedAppointments = appointments.filter((a) => a.status === 'completed');

  // Today's vertical timeline (Sorted by time string. Mock times map 09:00 AM, 11:00 AM, 02:30 PM nicely)
  const sortedTodayTimeline = [...todayAppointments].sort((a, b) => {
    return a.preferredTime.localeCompare(b.preferredTime);
  });

  // Upcoming appointments for next 3 days (Date range May 23, 24, 25)
  const upcomingThreeDays = appointments.filter((a) => {
    const d = a.preferredDate;
    return d >= '2026-05-23' && d <= '2026-05-25' && a.status === 'approved';
  }).sort((a, b) => a.preferredDate.localeCompare(b.preferredDate) || a.preferredTime.localeCompare(b.preferredTime));

  // Render tag colors per specified color scheme
  const getTypeTagStyles = (type: AppointmentType) => {
    switch (type) {
      case 'meeting':
        return 'bg-[#DBEAFE] text-[#1D4ED8] border-blue-200';
      case 'interview':
        return 'bg-[#FCE7F3] text-[#9D174D] border-pink-200';
      case 'invite':
        return 'bg-[#D1FAE5] text-[#065F46] border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getTypeLabel = (type: AppointmentType) => {
    if (type === 'meeting') return 'Meeting';
    if (type === 'interview') return 'Interview';
    return 'Invitation';
  };

  return (
    <div id="dashboard-view-panel" className="space-y-6 font-sans">
      
      {/* Visual greeting bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">SRC President Desk</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview of appointment requests, calendar timelines, and campus programs for <span className="font-semibold text-[#1B4F72]">Friday, 22 May 2026</span>
          </p>
        </div>
        <button
          id="btn-fast-manual-add"
          onClick={onRequestManualAdd}
          className="bg-[#1B4F72] hover:bg-[#153e5a] text-white py-2 px-4 rounded-xl text-xs font-semibold transition-transform active:scale-95 flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <UserPlus className="h-4 w-4 text-[#E8A020]" />
          <span>Manual Appointment</span>
        </button>
      </div>

      {/* 1. TOP ROW: 4 KPI METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Today's Appointments */}
        <div id="kpi-today" className="bg-white p-5 rounded-2xl border border-[#E4E8EF] shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 h-14 w-14 bg-blue-50/50 rounded-bl-full flex items-center justify-center text-[#1B4F72] transition-colors">
            <Clock className="h-5 w-5 mr-[-6px] mt-[-6px]" />
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Today's Schedule</p>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-slate-900">{todayAppointments.length}</span>
            <span className="text-[10px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">Approved</span>
          </div>
          <p className="text-slate-400 text-[11px] mt-1">Scheduled for Fri 22 May</p>
        </div>

        {/* Metric 2: Pending Requests with Red Badge if > 0 */}
        <div id="kpi-pending" className="bg-white p-5 rounded-2xl border border-[#E4E8EF] shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 h-14 w-14 bg-amber-50/50 rounded-bl-full flex items-center justify-center text-[#E8A020]">
            <AlertCircle className="h-5 w-5 mr-[-6px] mt-[-6px]" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Requests</p>
            {pendingCount > 0 && (
              <span className="animate-pulse h-2.5 w-2.5 rounded-full bg-rose-500"></span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-slate-900">{pendingCount}</span>
            {pendingCount > 0 ? (
              <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                Action Req
              </span>
            ) : (
              <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Clear
              </span>
            )}
          </div>
          <p className="text-slate-400 text-[11px] mt-1">Requires president review</p>
        </div>

        {/* Metric 3: Weekly Total */}
        <div id="kpi-week" className="bg-white p-5 rounded-2xl border border-[#E4E8EF] shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 h-14 w-14 bg-purple-50/50 rounded-bl-full flex items-center justify-center text-purple-700">
            <Calendar className="h-5 w-5 mr-[-6px] mt-[-6px]" />
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">This Week Total</p>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-slate-900">{thisWeekAppointments.length}</span>
            <span className="text-[10px] font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">Mon–Sun</span>
          </div>
          <p className="text-slate-400 text-[11px] mt-1">Active queue index</p>
        </div>

        {/* Metric 4: Completed This Semester */}
        <div id="kpi-completed" className="bg-white p-5 rounded-2xl border border-[#E4E8EF] shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 h-14 w-14 bg-emerald-50/50 rounded-bl-full flex items-center justify-center text-[#065F46]">
            <CheckCircle className="h-5 w-5 mr-[-6px] mt-[-6px]" />
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Semester</p>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-slate-900">{completedAppointments.length}</span>
            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">Closed</span>
          </div>
          <p className="text-slate-400 text-[11px] mt-1">Resolved sessions archive</p>
        </div>

      </div>

      {/* 2. MIDDLE ROW: TODAY'S SCHEDULE VERTICAL TIMELINE */}
      <div id="timeline-schedule-card" className="bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
        <h2 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-[#1B4F72]" />
          <span>Today's Schedule Timeline</span>
        </h2>

        {sortedTodayTimeline.length === 0 ? (
          <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">No Approved Slots Today</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Check appointments list to approve pending student meetings.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-100 pl-6 ml-3 space-y-6">
            {sortedTodayTimeline.map((appointment) => (
              <div key={appointment.id} className="relative group">
                {/* Timeline Node Ring */}
                <span className="absolute -left-[31px] top-1 h-4.5 w-4.5 rounded-full border-2 border-white bg-[#1B4F72] ring-4 ring-[#1B4F72]/10 group-hover:scale-110 transition-transform"></span>
                
                <div
                  className="bg-slate-50/60 hover:bg-slate-50 hover:shadow-xs transition-all border border-slate-100 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                  onClick={() => onSelectAppointment(appointment.id)}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-slate-900">{appointment.studentName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({appointment.matricNo})</span>
                      <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase tracking-wider ${getTypeTagStyles(appointment.type)}`}>
                        {getTypeLabel(appointment.type)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 italic">
                      "{appointment.purpose}"
                    </p>
                    <div className="flex items-center gap-3 text-slate-400 text-[11px] mt-1">
                      <span className="flex items-center gap-1 font-semibold text-[#1B4F72]">
                        <Clock className="h-3 w-3" />
                        {appointment.preferredTime}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {appointment.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 hidden md:inline">Click to manage</span>
                    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-[#1B4F72] transition-colors" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. BOTTOM ROW: TWO-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Pending Requests list */}
        <div id="pending-list-card" className="bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#E8A020]" />
                <span>Pending Appointment Requests</span>
              </h3>
              {pendingCount > 0 && (
                <span className="bg-rose-50 text-rose-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-rose-100 uppercase tracking-wide">
                  {pendingCount} Request{pendingCount > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">All caught up!</p>
                <p className="text-[10px] text-slate-400 mt-0.5">No outstanding student proposals need review.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-[#E4E8EF] hover:border-slate-300 transition-colors p-4 rounded-xl bg-slate-50/30 flex flex-col justify-between"
                  >
                    <div
                      className="cursor-pointer"
                      onClick={() => onSelectAppointment(req.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{req.studentName}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${getTypeTagStyles(req.type)}`}>
                          {getTypeLabel(req.type)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 italic">
                        "{req.purpose}"
                      </p>
                      <p className="text-[10px] text-[#1B4F72] font-semibold mt-2">
                        Preferred Date: {req.preferredDate} @ {req.preferredTime}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-slate-200/50 pt-2 get-btns mt-3">
                      <button
                        id={`decline-shortcut-${req.id}`}
                        onClick={() => onDecline(req.id)}
                        className="bg-rose-50 hover:bg-rose-150 text-rose-700 hover:text-rose-950 px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wide border border-rose-100 hover:border-rose-400 transition-colors cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        id={`approve-shortcut-${req.id}`}
                        onClick={() => onApprove(req.id)}
                        className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 px-3 py-1 rounded-lg text-[10px] font-black tracking-wide border border-emerald-100 hover:border-emerald-600 transition-colors cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming appointments for next 3 days */}
        <div id="upcoming-list-card" className="bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
          <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 mb-4">
            <Calendar className="h-4 w-4 text-[#1B4F72]" />
            <span>Upcoming (Next 3 Days)</span>
          </h3>

          {upcomingThreeDays.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
              <FileQuestion className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Upcoming Slots</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Nothing scheduled for tomorrow or the following 2 days.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {upcomingThreeDays.map((apt) => (
                <div
                  key={apt.id}
                  onClick={() => onSelectAppointment(apt.id)}
                  className="p-3 bg-slate-50 border border-slate-100 hover:border-[#1B4F72]/30 rounded-xl cursor-pointer hover:shadow-2xs transition-all space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">{apt.studentName}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${getTypeTagStyles(apt.type)}`}>
                      {getTypeLabel(apt.type)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#1B4F72]">{apt.preferredDate}</span>
                    <span className="text-slate-500">{apt.preferredTime}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 text-left truncate italic">"{apt.purpose}"</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
