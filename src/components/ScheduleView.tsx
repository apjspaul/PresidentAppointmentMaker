import React, { useState } from 'react';
import { Appointment, AppointmentType, AppointmentStatus } from '../types';
import { Calendar, Clock, MapPin, Plus, User, Info, CheckCircle2, X } from 'lucide-react';

interface ScheduleViewProps {
  appointments: Appointment[];
  onAddManualAppointment: (appointment: Omit<Appointment, 'id' | 'status' | 'presidentNote' | 'createdAt'>) => void;
}

const MALAYSIAN_FACULTIES = [
  'Faculty of Computing and Informatics (FKI)',
  'Faculty of Science and Technology (FST)',
  'Faculty of Engineering (FKJ)',
  'Faculty of Business, Economics and Accountancy (FPEP)',
  'Faculty of Social Sciences and Humanities (FSSK)',
  'Faculty of Psychology and Social Work (FPKS)',
  'Faculty of Education and Sport Science (FPPS)',
  'Faculty of Medicine and Health Sciences (FPSK)',
  'Faculty of Food Science and Nutrition (FSMP)',
  'Faculty of Tropical Forestry (FPT)',
  'Faculty of Sustainable Agriculture (FPL)',
  'Faculty of International Finance (FKAL)',
];

export default function ScheduleView({ appointments, onAddManualAppointment }: ScheduleViewProps) {
  // We'll focus default view on May 2026 where all sample data exists.
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(4); // 4 = May in 0-indexed months
  const [selectedDateStr, setSelectedDateStr] = useState('2026-05-22'); // Friday, 22 May 2026 by default

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    studentName: '',
    matricNo: '',
    faculty: MALAYSIAN_FACULTIES[0],
    email: '',
    phone: '',
    type: 'meeting' as AppointmentType,
    purpose: '',
    preferredDate: '2026-05-22',
    preferredTime: '10:00 AM',
    location: 'SRC Office Room 2',
  });

  const [formError, setFormError] = useState('');

  // Months labels
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Helper to get number of days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Helper to get first day of month index (0=Sun, 1=Mon, ...)
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Navigations
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  // Generate Date String helper (format: YYYY-MM-DD)
  const formatDateString = (dayNum: number) => {
    const mm = String(currentMonth + 1).padStart(2, '0');
    const dd = String(dayNum).padStart(2, '0');
    return `${currentYear}-${mm}-${dd}`;
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!manualForm.studentName.trim()) return setFormError('Name is required');
    if (!manualForm.matricNo.trim()) return setFormError('Matric number is required');
    if (manualForm.matricNo.trim().length > 10) return setFormError('Matric number cannot exceed 10 characters.');
    if (!manualForm.email.trim()) return setFormError('Contact email is required');
    if (!manualForm.purpose.trim()) return setFormError('Agenda/purpose details are required');

    onAddManualAppointment({
      ...manualForm,
      studentName: manualForm.studentName.trim(),
      matricNo: manualForm.matricNo.toUpperCase().trim(),
      email: manualForm.email.trim(),
      phone: manualForm.phone.trim() || '012-3456789',
      purpose: manualForm.purpose.trim(),
      location: manualForm.location.trim() || 'SRC Office Room',
    });

    setIsManualModalOpen(false);
    // Reset manual form except primary values
    setManualForm({
      studentName: '',
      matricNo: '',
      faculty: MALAYSIAN_FACULTIES[0],
      email: '',
      phone: '',
      type: 'meeting',
      purpose: '',
      preferredDate: '2026-05-22',
      preferredTime: '10:00 AM',
      location: 'SRC Office Room 2',
    });
  };

  // Filter approved/completed appointments for calendar cells
  const getDayAppointments = (dateStr: string) => {
    return appointments.filter(
      (a) => a.preferredDate === dateStr && (a.status === 'approved' || a.status === 'completed')
    );
  };

  const activeDayAppointments = appointments.filter(
    (a) => a.preferredDate === selectedDateStr && (a.status === 'approved' || a.status === 'completed')
  );

  const getEventTagColors = (type: AppointmentType) => {
    switch (type) {
      case 'meeting':
        return 'bg-blue-500 text-white';
      case 'interview':
        return 'bg-pink-500 text-white';
      case 'invite':
        return 'bg-emerald-500 text-white';
      default:
        return 'bg-slate-400 text-white';
    }
  };

  const getEventTagBorderColors = (type: AppointmentType) => {
    switch (type) {
      case 'meeting':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'interview':
        return 'bg-pink-50 text-pink-700 border-pink-100';
      case 'invite':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  // Build the grids of calendar cells
  const cells: React.ReactNode[] = [];

  // Empty cells leading up to 1st of the month
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(
      <div
        key={`empty-${i}`}
        className="min-h-[75px] md:min-h-[100px] bg-slate-50/40 border border-[#E4E8EF] opacity-40"
      ></div>
    );
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateString(day);
    const dayEvents = getDayAppointments(dateStr);
    const isSelected = selectedDateStr === dateStr;
    const isToday = currentYear === 2026 && currentMonth === 4 && day === 22; // Hardcode Friday, 22nd check

    cells.push(
      <div
        key={`day-${day}`}
        onClick={() => setSelectedDateStr(dateStr)}
        className={`min-h-[75px] md:min-h-[100px] p-1.5 md:p-2 border border-[#E4E8EF] transition-all flex flex-col justify-between cursor-pointer select-none relative ${
          isSelected ? 'bg-[#1B4F72]/5 ring-2 ring-[#1B4F72] z-10' : 'bg-white hover:bg-slate-50'
        }`}
      >
        <div className="flex justify-between items-center">
          <span
            className={`text-xs font-bold font-mono h-5 w-5 flex items-center justify-center rounded-full ${
              isToday
                ? 'bg-[#E8A020] text-white shadow-xs'
                : isSelected
                ? 'bg-[#1B4F72] text-white'
                : 'text-slate-800'
            }`}
          >
            {day}
          </span>
          {dayEvents.length > 0 && (
            <span className="text-[9px] font-black text-slate-400 font-mono">
              • {dayEvents.length} Slot{dayEvents.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Mini Colored blocks */}
        <div className="space-y-1 mt-1.5 overflow-hidden max-h-[45px] md:max-h-[60px] cursor-pointer">
          {dayEvents.slice(0, 3).map((event) => (
            <div
              key={event.id}
              className={`text-[9px] truncate px-1 py-0.2 rounded-md font-sans font-medium hover:brightness-95 ${getEventTagColors(
                event.type
              )}`}
              title={`${event.studentName} (${event.preferredTime})`}
            >
              <span className="font-bold mr-0.5">{event.preferredTime.split(' ')[0]}</span>
              {event.studentName.split(' ')[0]}
            </div>
          ))}
          {dayEvents.length > 3 && (
            <div className="text-[8px] font-mono text-slate-400 pl-1 font-semibold">
              + {dayEvents.length - 3} more...
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div id="schedule-view-wrapper" className="space-y-6 font-sans relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E4E8EF] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Council Executive Schedule</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Visualize the administrative schedule on our monthly calendar and schedule slots directly.
          </p>
        </div>
        <button
          id="btn-schedule-manual-add"
          onClick={() => setIsManualModalOpen(true)}
          className="bg-[#1B4F72] hover:bg-[#153e5a] text-white py-2 px-4 rounded-xl text-xs font-semibold hover:shadow-sm transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#E8A020]" />
          <span>Add Appointment Manually</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* CALENDAR COLUMN */}
        <div className="lg:col-span-3 bg-white border border-[#E4E8EF] rounded-2xl shadow-sm p-4 space-y-4">
          
          {/* Calendar Month Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#1B4F72]" />
              <span>
                {monthNames[currentMonth]} {currentYear}
              </span>
            </h2>
            <div className="flex gap-2">
              <button
                id="btn-prev-month"
                onClick={handlePrevMonth}
                className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-xs font-bold px-2 cursor-pointer"
              >
                ◀ Prev
              </button>
              <button
                id="btn-next-month"
                onClick={handleNextMonth}
                className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-xs font-bold px-2 cursor-pointer"
              >
                Next ▶
              </button>
            </div>
          </div>

          {/* Table grid header weekdays */}
          <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-500 pr-1 select-none">
            {daysOfWeek.map((day) => (
              <div key={day} className="py-2 bg-slate-50 rounded-lg">
                {day}
              </div>
            ))}
          </div>

          {/* Primary Calendar Day Blocks */}
          <div className="grid grid-cols-7 gap-1 border border-slate-100 rounded-xl overflow-hidden shadow-2xs">
            {cells}
          </div>
        </div>

        {/* DAY DETAIL LIST SIDEBAR */}
        <div className="bg-white border border-[#E4E8EF] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[10px] font-bold text-[#E8A020] uppercase tracking-wider block">Day Agenda</span>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">{selectedDateStr}</h3>
          </div>

          {activeDayAppointments.length === 0 ? (
            <div className="py-8 text-center text-slate-400 space-y-1">
              <Info className="h-6 w-6 mx-auto text-slate-300" />
              <p className="text-xs font-semibold text-slate-500">No Appointments</p>
              <p className="text-[10px]">There are no approved or completed appointments for this calendar date.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {activeDayAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className={`p-3 border rounded-xl space-y-2 ${getEventTagBorderColors(apt.type)}`}
                >
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-xs font-bold text-slate-900 block truncate">{apt.studentName}</span>
                    <span className="text-[9px] font-bold font-mono text-slate-400 capitalize bg-white/60 border border-slate-200/40 px-1 py-0.2 rounded">
                      {apt.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600">
                    <p className="flex items-center gap-1 font-semibold text-[#1B4F72]">
                      <Clock className="h-3 w-3" />
                      {apt.preferredTime}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span className="truncate">{apt.location}</span>
                    </p>
                  </div>

                  <p className="text-[10px] text-slate-500 italic border-t border-slate-200/40 pt-1">
                    "{apt.purpose}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ADD APPOINTMENT MANUALLY MODAL (Toggles with state) */}
      {isManualModalOpen && (
        <div id="manual-add-modal-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#E4E8EF] w-full max-w-lg rounded-2xl shadow-xl overflow-hidden relative">
            <button
              id="close-manual-modal"
              onClick={() => setIsManualModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="p-6 bg-[#0F2E42] text-white">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#E8A020]" />
                <span>President Direct Scheduler</span>
              </h3>
              <p className="text-[11px] text-slate-300 mt-1">
                Bypasses the public student form to directly register an approved appointment in the ledger.
              </p>
            </div>

            <form onSubmit={handleManualSubmit} className="p-6 space-y-4 text-left">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs font-semibold">
                  {formError}
                </div>
              )}

              {/* Grid 1: Name and Matric */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Student Name</label>
                  <input
                    id="manual-name"
                    type="text"
                    required
                    value={manualForm.studentName}
                    onChange={(e) => setManualForm((p) => ({ ...p, studentName: e.target.value }))}
                    placeholder="e.g. Ali Bin Abu"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#1B4F72]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Matric No. (Max 10 chars)</label>
                  <input
                    id="manual-matric"
                    type="text"
                    required
                    maxLength={10}
                    value={manualForm.matricNo}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
                      if (sanitized.length <= 10) {
                        setManualForm((p) => ({ ...p, matricNo: sanitized }));
                      }
                    }}
                    placeholder="e.g. BI23110353"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#1B4F72] font-mono"
                  />
                </div>
              </div>

              {/* Grid 2: Faculty dropdown & Contacts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Faculty / School</label>
                  <select
                    id="manual-faculty"
                    value={manualForm.faculty}
                    onChange={(e) => setManualForm((p) => ({ ...p, faculty: e.target.value }))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {MALAYSIAN_FACULTIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Student Email</label>
                  <input
                    id="manual-email"
                    type="email"
                    required
                    value={manualForm.email}
                    onChange={(e) => setManualForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="e.g. student@ums.edu.my"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* Grid 3: DateTime & Type */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 col-span-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Type</label>
                  <select
                    id="manual-type"
                    value={manualForm.type}
                    onChange={(e) => setManualForm((p) => ({ ...p, type: e.target.value as AppointmentType }))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="meeting">Meeting</option>
                    <option value="interview">Interview</option>
                    <option value="invite">Invitation</option>
                  </select>
                </div>
                <div className="space-y-1 col-span-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Date</label>
                  <input
                    id="manual-date"
                    type="date"
                    required
                    value={manualForm.preferredDate}
                    onChange={(e) => setManualForm((p) => ({ ...p, preferredDate: e.target.value }))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1 col-span-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Time Slot</label>
                  <input
                    id="manual-time"
                    type="text"
                    required
                    value={manualForm.preferredTime}
                    onChange={(e) => setManualForm((p) => ({ ...p, preferredTime: e.target.value }))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* Location & Purpose */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Location</label>
                <input
                  id="manual-location"
                  type="text"
                  required
                  value={manualForm.location}
                  onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g. Student Union Suite"
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Purpose / Agenda Details</label>
                <textarea
                  id="manual-purpose"
                  rows={3}
                  required
                  value={manualForm.purpose}
                  onChange={(e) => setManualForm((p) => ({ ...p, purpose: e.target.value }))}
                  placeholder="Briefly describe the agenda of the manually added appointment..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                ></textarea>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  id="btn-cancel-manual"
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-manual"
                  type="submit"
                  className="flex-1 py-2.5 bg-[#1B4F72] hover:bg-[#153e5a] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#E8A020]" />
                  <span>Register Approved Slot</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
