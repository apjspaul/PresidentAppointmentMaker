import React, { useState } from 'react';
import { Appointment, AppointmentType, AppointmentStatus } from '../types';
import { Search, Filter, Calendar, Clock, MapPin, User, Mail, Phone, BookOpen, UserCheck, MessageSquare, Tag, X, FileEdit, CheckCircle2, ChevronRight, AlertCircle, Trash } from 'lucide-react';

interface AppointmentsViewProps {
  appointments: Appointment[];
  selectedId: string | null;
  onSelectID: (id: string | null) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onUpdateNote: (id: string, note: string) => void;
  onAddAppointmentManually: () => void;
}

export default function AppointmentsView({
  appointments,
  selectedId,
  onSelectID,
  onUpdateStatus,
  onUpdateNote,
  onAddAppointmentManually,
}: AppointmentsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'meeting' | 'interview' | 'invite'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tempNote, setTempNote] = useState('');

  // Handle row click & set note state for the selected item
  const handleSelectRow = (apt: Appointment) => {
    onSelectID(apt.id);
    setTempNote(apt.presidentNote || '');
  };

  const selectedAppointment = appointments.find((a) => a.id === selectedId);

  // Search and Filter logic
  const filteredAppointments = appointments.filter((apt) => {
    // Search query matching
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      apt.studentName.toLowerCase().includes(searchLower) ||
      apt.matricNo.toLowerCase().includes(searchLower) ||
      apt.purpose.toLowerCase().includes(searchLower) ||
      (apt.location && apt.location.toLowerCase().includes(searchLower));

    // Active Tab (Type)
    const matchesTab = activeTab === 'all' || apt.type === activeTab;

    // Status Dropdown
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;

    return matchesSearch && matchesTab && matchesStatus;
  });

  // Color mappings
  const getTypeBadgeStyle = (type: AppointmentType) => {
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

  const getStatusBadgeStyle = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'approved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'declined':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'completed':
        return 'bg-slate-200 text-slate-700 border-slate-300';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const handleSaveNote = (id: string) => {
    onUpdateNote(id, tempNote);
  };

  return (
    <div id="appointments-view-wrapper" className="space-y-6 font-sans relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Appointment Registry</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Search, filter, categorize, and oversee all historic and current student engagement sessions.
          </p>
        </div>
        <button
          id="btn-trigger-manual-add"
          onClick={onAddAppointmentManually}
          className="bg-[#1B4F72] hover:bg-[#153e5a] text-white py-2 px-4 rounded-xl text-xs font-semibold transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
        >
          Add appointment
        </button>
      </div>

      {/* SEARCH AND FILTERS ROW */}
      <div className="bg-white border border-[#E4E8EF] p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="search-appointments-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, matric number, purpose keyword..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] bg-slate-50"
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#1B4F72] shrink-0" />
            <span className="text-xs text-slate-500 font-semibold uppercase">Status:</span>
            <select
              id="status-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none bg-slate-50 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Tab Filters (Meetings, Interviews, Invitations) */}
        <div className="flex border-b border-[#E4E8EF] overflow-x-auto gap-2 text-xs font-bold scrollbar-none">
          {[
            { id: 'all', label: 'All Requests' },
            { id: 'meeting', label: 'Meetings Only' },
            { id: 'interview', label: 'Interviews Only' },
            { id: 'invite', label: 'Invitations Only' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-2.5 px-4 relative cursor-pointer ${
                activeTab === tab.id
                  ? 'text-[#1B4F72] border-b-2 border-b-[#1B4F72]'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* APPOINTMENTS LIST GRID/TABLE */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Main List Column */}
        <div className="xl:col-span-2 space-y-3">
          {filteredAppointments.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-[#E4E8EF] shadow-sm">
              <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No appointments found matching this filter</p>
              <p className="text-[11px] text-slate-400 mt-1">Try resetting the status filter dropdown, search filter query, or category tabs.</p>
            </div>
          ) : (
            filteredAppointments.map((apt) => (
              <div
                key={apt.id}
                id={`appointment-row-${apt.id}`}
                onClick={() => handleSelectRow(apt)}
                className={`flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-white hover:bg-slate-50/50 transition-all border rounded-2xl cursor-pointer ${
                  selectedId === apt.id ? 'border-2 border-[#1B4F72] bg-slate-50 shadow-xs' : 'border-[#E4E8EF] shadow-sm'
                }`}
              >
                <div className="space-y-1 flex-1 pr-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900">{apt.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono font-medium">({apt.matricNo})</span>
                    
                    <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold uppercase tracking-wider ${getTypeBadgeStyle(apt.type)}`}>
                      {apt.type === 'meeting' ? 'Meeting' : apt.type === 'interview' ? 'Interview' : 'Invitation'}
                    </span>

                    <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold uppercase tracking-wider ${getStatusBadgeStyle(apt.status)}`}>
                      {apt.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1 italic text-left">
                    "{apt.purpose}"
                  </p>

                  <div className="flex items-center gap-4 text-slate-400 text-[10px] pt-1">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Calendar className="h-3 w-3 text-[#1B4F72]" />
                      {apt.preferredDate}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Clock className="h-3 w-3 text-[#1B4F72]" />
                      {apt.preferredTime}
                    </span>
                    <span className="flex items-center gap-1 max-w-xs truncate">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {apt.location}
                    </span>
                  </div>
                </div>

                {/* Quick Actions column */}
                <div className="flex items-center gap-2 mt-4 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 w-full md:w-auto justify-end">
                  {apt.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        id={`btn-reg-decline-${apt.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(apt.id, 'declined');
                        }}
                        className="p-1 px-2 text-[10px] bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-950 font-black tracking-wide border border-rose-100 rounded-lg cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        id={`btn-reg-approve-${apt.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(apt.id, 'approved');
                        }}
                        className="p-1 px-2.5 text-[10px] bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white font-black tracking-wide border border-emerald-100 rounded-lg cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  )}

                  {apt.status === 'approved' && (
                    <button
                      id={`btn-reg-complete-${apt.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateStatus(apt.id, 'completed');
                      }}
                      className="p-1 px-2.5 text-[10px] bg-[#1B4F72]/10 text-[#1B4F72] hover:bg-[#1B4F72] hover:text-white font-semibold rounded-lg cursor-pointer"
                    >
                      Mark Complete
                    </button>
                  )}

                  <button className="text-xs text-slate-400 hover:text-slate-800 p-1 flex items-center gap-0.5 ml-2">
                    <span className="text-[10px]">Open details</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* SIDE DETAIL PANEL */}
        <div className="xl:sticky xl:top-[125px]">
          {selectedAppointment ? (
            <div id="appointment-detail-sidebar" className="bg-white border border-[#1B4F72]/30 rounded-2xl p-6 shadow-md space-y-5 relative">
              <button
                id="btn-close-detail"
                onClick={() => onSelectID(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 hover:bg-slate-100 rounded-lg"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${getTypeBadgeStyle(selectedAppointment.type)}`}>
                  {selectedAppointment.type}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2">{selectedAppointment.studentName}</h3>
                <p className="text-[11px] text-slate-400 font-mono">Matric No: {selectedAppointment.matricNo}</p>
              </div>

              <div className="border-t border-b border-slate-100 py-4 space-y-3.5 text-xs text-slate-600">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-4 w-4 text-[#1B4F72] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Faculty</span>
                    <span className="font-medium text-slate-800">{selectedAppointment.faculty}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#1B4F72] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Student Email</span>
                    <span className="font-mono text-slate-800">{selectedAppointment.email}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#1B4F72] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Contact Number</span>
                    <span className="font-medium text-slate-800">{selectedAppointment.phone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-[#1B4F72] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Scheduled Date/Time</span>
                    <span className="font-bold text-[#1B4F72]">{selectedAppointment.preferredDate}</span> •{' '}
                    <span className="font-semibold text-slate-800">{selectedAppointment.preferredTime}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#1B4F72] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[10px] text-slate-400 uppercase">Venue Location</span>
                    <span className="font-semibold text-slate-800">{selectedAppointment.location}</span>
                  </div>
                </div>

                {/* Purpose details */}
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl mt-3">
                  <span className="font-semibold text-[10px] text-slate-400 uppercase block mb-1">Request Purpose</span>
                  <p className="text-xs text-slate-700 italic leading-relaxed">
                    "{selectedAppointment.purpose}"
                  </p>
                </div>
              </div>

              {/* President Internal Note adder */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5 text-[#E8A020]" />
                  <span>President Executive Note</span>
                </label>
                <textarea
                  id="internal-note-textarea"
                  rows={3}
                  value={tempNote}
                  onChange={(e) => setTempNote(e.target.value)}
                  placeholder="Record campus discussion outcome, decision details or followup coordinates..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#1B4F72] text-slate-800"
                ></textarea>
                <button
                  id="btn-save-internal-note"
                  onClick={() => handleSaveNote(selectedAppointment.id)}
                  className="w-full bg-[#1B4F72]/10 text-[#1B4F72] hover:bg-[#1B4F72] hover:text-white py-1.5 px-3 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                >
                  Save Note / Memo
                </button>
              </div>

              {/* Status Update Dropdown triggers */}
              <div className="space-y-1 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Override Status</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                  {selectedAppointment.status === 'pending' ? (
                    <>
                      <button
                        id="btn-detail-decline"
                        onClick={() => {
                          onUpdateStatus(selectedAppointment.id, 'declined');
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-800 hover:text-rose-950 py-2 border border-rose-200 rounded-xl cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        id="btn-detail-approve"
                        onClick={() => {
                          onUpdateStatus(selectedAppointment.id, 'approved');
                        }}
                        className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 py-2 border border-emerald-200 rounded-xl cursor-pointer"
                      >
                        Approve
                      </button>
                    </>
                  ) : selectedAppointment.status === 'approved' ? (
                    <button
                      id="btn-detail-complete"
                      onClick={() => {
                        onUpdateStatus(selectedAppointment.id, 'completed');
                      }}
                      className="col-span-2 bg-[#1B4F72] text-white hover:bg-[#153e5a] py-2 rounded-xl text-center cursor-pointer"
                    >
                      Mark as Completed
                    </button>
                  ) : (
                    <div className="col-span-2 text-center text-[11px] py-1.5 bg-slate-100 rounded-xl text-slate-500 font-medium">
                      Status closed ({selectedAppointment.status})
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-400 select-none">
              <UserCheck className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-500">No selection</p>
              <p className="text-[10px] mt-0.5 leading-relaxed">Click any appointment row to open the active management panel, edit executive notes, or coordinate status.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
