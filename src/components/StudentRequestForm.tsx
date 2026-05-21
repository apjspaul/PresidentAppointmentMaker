import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Appointment, AppointmentType } from '../types';
import { Calendar, Clock, MapPin, User, Mail, Phone, BookOpen, FileText, CheckCircle2, ChevronLeft } from 'lucide-react';

interface StudentRequestFormProps {
  onAddAppointment: (appointment: Omit<Appointment, 'id' | 'status' | 'presidentNote' | 'createdAt'>) => void;
  onBackToLanding: () => void;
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

export default function StudentRequestForm({ onAddAppointment, onBackToLanding }: StudentRequestFormProps) {
  const [formData, setFormData] = useState({
    studentName: '',
    matricNo: '',
    faculty: MALAYSIAN_FACULTIES[0],
    email: '',
    phone: '',
    type: 'meeting' as AppointmentType,
    purpose: '',
    preferredDate: '',
    preferredTime: '',
    location: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'purpose' && value.length > 300) return; // character limit safeguard
    if (name === 'matricNo') {
      const sanitized = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      if (sanitized.length > 10) return;
      setFormData((prev) => ({ ...prev, [name]: sanitized }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Field Validations
    if (!formData.studentName.trim()) return setError('Please enter your full name.');
    if (!formData.matricNo.trim()) return setError('Please provide your Matric card number.');
    if (formData.matricNo.trim().length > 10) return setError('Matric number cannot exceed 10 characters.');
    if (!formData.email.trim() || !formData.email.includes('@')) return setError('Please enter a valid student email address.');
    if (!formData.phone.trim()) return setError('Please provide a phone number for contact verification.');
    if (!formData.preferredDate) return setError('Please pick a preferred date.');
    if (!formData.preferredTime) return setError('Please pick a preferred time.');
    if (!formData.purpose.trim() || formData.purpose.trim().length < 10) {
      return setError('Please provide a purpose of request (minimum 10 characters).');
    }

    // Submit via parent callback
    onAddAppointment({
      studentName: formData.studentName.trim(),
      matricNo: formData.matricNo.trim().toUpperCase(),
      faculty: formData.faculty,
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      type: formData.type,
      purpose: formData.purpose.trim(),
      preferredDate: formData.preferredDate,
      preferredTime: formData.preferredTime,
      location: formData.location.trim() || 'SRC Office, Student Union Center',
    });

    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div id="student-form-success" className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-12 font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white border border-[#E4E8EF] p-8 md:p-10 rounded-2xl shadow-md text-center max-w-lg w-full"
        >
          <div className="inline-flex items-center justify-center p-4 bg-emerald-50 rounded-full text-emerald-600 mb-6">
            <CheckCircle2 className="h-12 w-12" />
          </div>

          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
            Submission Successful
          </h2>
          <p className="text-sm text-emerald-700 font-semibold mt-1">Receipt Confirmed</p>

          <div className="my-6 p-4 rounded-xl bg-slate-50 border border-[#E4E8EF] text-left space-y-2.5 text-xs text-slate-600">
            <p className="border-b border-dashed border-slate-200 pb-2">
              <span className="font-semibold text-slate-800">Student Name:</span> {formData.studentName}
            </p>
            <p className="border-b border-dashed border-slate-200 pb-2">
              <span className="font-semibold text-slate-800">Matric No:</span> {formData.matricNo.toUpperCase()}
            </p>
            <p className="border-b border-dashed border-slate-200 pb-2">
              <span className="font-semibold text-slate-800">Request Category:</span>{' '}
              <span className="font-medium capitalize text-[#1B4F72]">{formData.type}</span>
            </p>
            <p>
              <span className="font-semibold text-slate-800">Proposed Slot:</span> {formData.preferredDate} at{' '}
              {formData.preferredTime}
            </p>
          </div>

          <p className="text-sm text-slate-600 mb-8 leading-relaxed">
            Your request has been submitted. The SRC President will review and respond shortly! Approved requests will appear on the student appointment registry.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              id="request-another-btn"
              onClick={() => {
                setFormData({
                  studentName: '',
                  matricNo: '',
                  faculty: MALAYSIAN_FACULTIES[0],
                  email: '',
                  phone: '',
                  type: 'meeting',
                  purpose: '',
                  preferredDate: '',
                  preferredTime: '',
                  location: '',
                });
                setIsSubmitted(false);
              }}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 px-4 rounded-xl text-xs font-semibold transition-transform active:scale-95 cursor-pointer"
            >
              Submit Another Request
            </button>
            <button
              id="return-home-btn"
              onClick={onBackToLanding}
              className="flex-1 bg-[#1B4F72] hover:bg-[#153e5a] text-white py-3 px-4 rounded-xl text-xs font-semibold transition-transform active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
            >
              Return to Portal Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div id="student-form-container" className="min-h-screen bg-[#F5F7FA] font-sans">
      {/* Dynamic Header */}
      <header className="bg-white border-b border-[#E4E8EF] py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-between">
          <button
            id="back-to-portal-btn"
            onClick={onBackToLanding}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1B4F72] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Portal Home</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="p-1 bg-[#1B4F72] text-[#E8A020] rounded-md">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-slate-900 tracking-tight uppercase">Public Appointment Registry</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white border border-[#E4E8EF] rounded-2xl p-6 md:p-8 shadow-sm">
          {/* Form Header */}
          <div className="border-b border-[#E4E8EF] pb-6 mb-8 text-center md:text-left">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Appointment Request</h1>
            <p className="text-slate-500 text-xs mt-1 leading-relaxed">
              If you require a coordination meeting, interview slot, or want to invite the Student Representative Council (SRC) President to your club's programme, fill in your requests below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Grid for Name & Matric */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="studentName">
                  Full Name (AS PER MATRIC CARD) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="studentName"
                    name="studentName"
                    type="text"
                    required
                    value={formData.studentName}
                    onChange={handleInputChange}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                    placeholder="e.g. Ali Bin Kamal"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="matricNo">
                  Matric No. (Max 10 characters) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold font-mono">ID</span>
                  <input
                    id="matricNo"
                    name="matricNo"
                    type="text"
                    required
                    maxLength={10}
                    value={formData.matricNo}
                    onChange={handleInputChange}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50 font-mono"
                    placeholder="e.g. BI23110353"
                  />
                </div>
              </div>
            </div>

            {/* Faculty Dropdown */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="faculty">
                Faculty / School <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <select
                  id="faculty"
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleInputChange}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50 appearance-none"
                >
                  {MALAYSIAN_FACULTIES.map((fac) => (
                    <option key={fac} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 p-3 pointer-events-none text-slate-400 text-xs">▼</div>
              </div>
            </div>

            {/* Contact Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="email">
                  Student Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                    placeholder="e.g. ali@ums.edu.my"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="phone">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                    placeholder="e.g. 0123456789"
                  />
                </div>
              </div>
            </div>

            {/* Type Picker */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Appointment Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'meeting', label: 'Meeting', color: 'border-blue-400 text-blue-800 focus:ring-blue-500 bg-blue-50/20' },
                  { id: 'interview', label: 'Interview', color: 'border-pink-400 text-pink-800 focus:ring-pink-500 bg-pink-50/20' },
                  { id: 'invite', label: 'Programme Invitation', color: 'border-emerald-400 text-emerald-800 focus:ring-emerald-500 bg-emerald-50/20' },
                ].map((option) => (
                  <label
                    key={option.id}
                    className={`border rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-center hover:bg-slate-50 transition-colors ${
                      formData.type === option.id ? `${option.color} border-2 font-bold` : 'border-slate-200'
                    }`}
                  >
                    <input
                      name="type"
                      type="radio"
                      value={option.id}
                      checked={formData.type === option.id}
                      onChange={() => setFormData((prev) => ({ ...prev, type: option.id as AppointmentType }))}
                      className="sr-only"
                    />
                    <span className="text-xs">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Grid for DateTime & Location */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="preferredDate">
                  Preferred Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    required
                    value={formData.preferredDate}
                    onChange={handleInputChange}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="preferredTime">
                  Preferred Time Slot <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="preferredTime"
                    name="preferredTime"
                    type="text"
                    required
                    value={formData.preferredTime}
                    onChange={handleInputChange}
                    placeholder="e.g. 11:00 AM"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="location">
                  Venue Preference <span className="text-slate-400">(Optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g. BK 1 / Online"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                  />
                </div>
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="purpose">
                  Appointment Purpose / Event Description <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] font-mono font-medium text-slate-400">
                  {formData.purpose.length}/300 Chars
                </span>
              </div>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <textarea
                  id="purpose"
                  name="purpose"
                  required
                  rows={4}
                  value={formData.purpose}
                  onChange={handleInputChange}
                  placeholder="Detail the agenda, event topic, or meeting items clearly. Minimum 10 characters."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-400/30 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                ></textarea>
              </div>
            </div>

            <button
              id="submit-request-form-btn"
              type="submit"
              className="w-full bg-[#1B4F72] hover:bg-[#153e5a] text-white py-3 px-4 rounded-xl text-xs font-semibold hover:shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              Submit Appointment Proposal
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
