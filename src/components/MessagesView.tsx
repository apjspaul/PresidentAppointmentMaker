import React, { useState } from 'react';
import { Appointment, AppointmentType, AppointmentStatus } from '../types';
import { MessageSquare, Phone, Send, Info, Tag, Calendar, User, Search, UserCheck } from 'lucide-react';

interface MessagesViewProps {
  appointments: Appointment[];
  onUpdateNote: (id: string, note: string) => void;
  selectedId: string | null;
  onSelectID: (id: string | null) => void;
}

export default function MessagesView({
  appointments,
  onUpdateNote,
  selectedId,
  onSelectID,
}: MessagesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMemosFilter, setOnlyMemosFilter] = useState(false);
  const [typedNote, setTypedNote] = useState('');

  // Filtering list
  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.matricNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.purpose.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMemo = !onlyMemosFilter || !!apt.presidentNote.trim();

    return matchesSearch && matchesMemo;
  });

  const selectedApt = appointments.find((a) => a.id === selectedId);

  // Initialize text box when appointment changes
  React.useEffect(() => {
    if (selectedApt) {
      setTypedNote(selectedApt.presidentNote || '');
    } else {
      setTypedNote('');
    }
  }, [selectedId, selectedApt]);

  // Handle saving the memo
  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApt) return;
    onUpdateNote(selectedApt.id, typedNote);
  };

  // WhatsApp Deep link Formatter with Malaysian country code (60)
  const getWhatsAppLink = (phoneNo: string) => {
    // Strip everything except numbers
    let digits = phoneNo.replace(/\D/g, '');
    
    // If it starts with '0', strip '0' and add '60'
    if (digits.startsWith('0')) {
      digits = '60' + digits.substring(1);
    } else if (!digits.startsWith('60')) {
      // If it doesn't start with 60 already, prepend
      digits = '60' + digits;
    }
    
    return `https://wa.me/${digits}`;
  };

  const getTypeBadgeStyle = (type: AppointmentType) => {
    switch (type) {
      case 'meeting':
        return 'bg-blue-100 text-blue-800';
      case 'interview':
        return 'bg-pink-100 text-pink-800';
      case 'invite':
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div id="messages-view-wrapper" className="space-y-6 font-sans">
      
      {/* Intro Header */}
      <div className="bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">President Executive Memos & Communications</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review, log, and annotate dialogue outcomes. Open deep-links to immediately message student leaders on WhatsApp regarding schedule changes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT COLUMN: LIST OF THREADS / SESSIONS */}
        <div className="bg-white border border-[#E4E8EF] rounded-2xl shadow-sm p-4 space-y-4 lg:col-span-1">
          
          {/* Thread Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="search-memo-students"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or topic..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] bg-slate-50"
            />
          </div>

          {/* Toggle for only showing those with notes */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-slate-600 uppercase">Memos filter:</span>
            <button
              id="toggle-memos-only"
              onClick={() => setOnlyMemosFilter(!onlyMemosFilter)}
              className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-all border cursor-pointer ${
                onlyMemosFilter
                  ? 'bg-amber-50 text-[#E8A020] border-amber-200 shadow-2xs'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {onlyMemosFilter ? '★ Only with Memos' : 'All Sessions'}
            </button>
          </div>

          {/* List queue */}
          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
            {filteredAppointments.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <p className="text-xs font-semibold text-slate-500">No matching threads</p>
                <p className="text-[10px] mt-0.5 text-slate-350">Create a memo note in appointments list first!</p>
              </div>
            ) : (
              filteredAppointments.map((apt) => (
                <div
                  key={apt.id}
                  id={`memo-row-${apt.id}`}
                  onClick={() => onSelectID(apt.id)}
                  className={`p-3 border rounded-xl transition-all cursor-pointer text-left select-none relative ${
                    selectedId === apt.id
                      ? 'border-[#1B4F72] bg-[#1B4F72]/5 ring-1 ring-[#1B4F72]'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 truncate block max-w-[130px]">
                      {apt.studentName}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono font-medium">{apt.preferredDate}</span>
                  </div>
                  
                  <p className="text-[10px] text-slate-500 truncate mt-1 italic">
                    {apt.presidentNote.trim() ? `"${apt.presidentNote}"` : `No note recorded yet...`}
                  </p>

                  <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-dashed border-slate-100 mt-2">
                    <span className="text-slate-400 uppercase tracking-wide font-medium">{apt.type}</span>
                    {apt.presidentNote.trim() && (
                      <span className="text-[9px] bg-amber-50 text-[#E8A020] px-1.5 py-0.2 rounded font-bold border border-amber-100">
                        Memo
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE THREAD WRITER & DETAILS */}
        <div className="lg:col-span-2">
          {selectedApt ? (
            <div id="memo-details-card" className="bg-white border border-[#E4E8EF] rounded-2xl p-6 shadow-sm space-y-6">
              
              {/* Header with quick student name */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedApt.studentName}</h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Matric Card: {selectedApt.matricNo} • {selectedApt.faculty}
                  </span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getTypeBadgeStyle(selectedApt.type)}`}>
                  {selectedApt.type}
                </span>
              </div>

              {/* Status / Date details */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-slate-50 p-3.5 rounded-xl text-xs text-slate-600 border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Status</span>
                  <span className="capitalize font-semibold text-slate-700">{selectedApt.status}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Scheduled Slot</span>
                  <span className="font-semibold text-slate-700">{selectedApt.preferredDate}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Preferred Time</span>
                  <span className="font-semibold text-slate-700">{selectedApt.preferredTime}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Meeting Description Received</span>
                <p className="italic bg-slate-50/55 p-3 rounded-xl border border-slate-100 leading-relaxed text-slate-700">
                  "{selectedApt.purpose}"
                </p>
              </div>

              {/* THREAD CHAT PREVIEW / NOTE VIEW */}
              <div className="space-y-3.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Recorded Notes history</span>
                
                {selectedApt.presidentNote.trim() ? (
                  <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-[#E8A020]">
                      <span className="font-bold flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" />
                        President Note
                      </span>
                      <span className="text-[9px] font-mono">Recorded in registry</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed italic">
                      "{selectedApt.presidentNote}"
                    </p>
                  </div>
                ) : (
                  <div className="p-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-400 text-xs">
                    No active memo written for this session yet. Write below to save student comments!
                  </div>
                )}
              </div>

              {/* MEMO FORM */}
              <form onSubmit={handleSaveNote} className="space-y-3 pt-3 border-t border-slate-100">
                <label className="text-[11px] font-bold text-slate-700 uppercase block">
                  Write or Edit internal Memo Notes <span className="text-[9px] text-slate-400 font-normal italic">(President view only)</span>
                </label>
                <div className="relative">
                  <textarea
                    id="memo-edit-textarea"
                    rows={4}
                    value={typedNote}
                    onChange={(e) => setTypedNote(e.target.value)}
                    placeholder="Enter discussion notes, resolutions, follow-up actions..."
                    className="w-full text-xs p-3 border border-slate-200 focus:outline-none focus:border-[#1B4F72] rounded-2xl bg-slate-50"
                  ></textarea>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* WhatsApp Link directly */}
                  <a
                    id="wa-link-anchor"
                    href={getWhatsAppLink(selectedApt.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Contact {selectedApt.studentName.split(' ')[0]} (WhatsApp)</span>
                  </a>

                  <button
                    id="btn-save-memo-form"
                    type="submit"
                    className="flex-1 bg-[#1B4F72] hover:bg-[#153e5a] text-white rounded-xl py-2.5 px-4 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Save Memo Details
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400 select-none">
              <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-500">No session selected</p>
              <p className="text-[10px] mt-0.5 leading-relaxed">Choose an appointment from the left-hand panel to open its discussion log, edit executive notes, or open a WhatsApp deep-link.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
