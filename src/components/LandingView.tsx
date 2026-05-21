import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, GraduationCap, ArrowRight, UserCheck, Key, AlertCircle } from 'lucide-react';

interface LandingViewProps {
  onLoginSuccess: () => void;
  onNavigateToRequest: () => void;
}

export default function LandingView({ onLoginSuccess, onNavigateToRequest }: LandingViewProps) {
  const [isPresidentMode, setIsPresidentMode] = useState(false);
  const [email, setEmail] = useState('president@ums.edu.my');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Simple robust prototype check
    setTimeout(() => {
      if (email.trim() === 'president@ums.edu.my' && password === '123456') {
        onLoginSuccess();
      } else {
        setError('Invalid student council admin credentials. Please try again.');
        setIsSubmitting(false);
      }
    }, 450);
  };

  return (
    <div id="landing-container" className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-12">
      {/* Brand Header */}
      <div className="text-center mb-10 max-w-md">
        <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-[#1B4F72] to-[#0F2E42] rounded-2xl shadow-md text-white mb-4">
          <GraduationCap className="h-10 w-10 text-[#E8A020]" />
        </div>
        <h1 id="landing-title" className="text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
          AppointmentMaker
        </h1>
        <p className="text-slate-600 mt-2 text-sm leading-relaxed">
          Student Representative Council (SRC) Appointment Portal. Streamlining student engagement and university leadership meetings.
        </p>
      </div>

      <div className="w-full max-w-md">
        {!isPresidentMode ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Student Request Option */}
            <button
              id="student-option-btn"
              onClick={onNavigateToRequest}
              className="w-full bg-white hover:bg-slate-50 border border-[#E4E8EF] hover:border-[#1B4F72] transition-all p-6 rounded-2xl shadow-sm text-left flex items-start gap-4 ring-1 hover:ring-2 hover:ring-[#1B4F72]/10 group"
            >
              <div className="p-3 bg-emerald-50 rounded-xl text-[#065F46] mt-1 shrink-0">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase mb-1 block">Students</span>
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#1B4F72] transition-colors">
                  Request an Appointment
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Submit requests for formal meetings, interview opportunities, or project/event invitations to the SRC President.
                </p>
                <span className="inline-flex items-center text-xs font-medium text-[#1B4F72] mt-4 gap-1">
                  Go to Request Form <ArrowRight className="h-3 w-3 translate-x-0 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>

            {/* Official President Login Option */}
            <button
              id="president-option-btn"
              onClick={() => setIsPresidentMode(true)}
              className="w-full bg-white hover:bg-slate-50 border border-[#E4E8EF] hover:border-[#E8A020] transition-all p-6 rounded-2xl shadow-sm text-left flex items-start gap-4 ring-1 hover:ring-2 hover:ring-[#E8A020]/10 group"
            >
              <div className="p-3 bg-amber-50 rounded-xl text-[#E8A020] mt-1 shrink-0">
                <Shield className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold text-amber-700 tracking-wider uppercase mb-1 block">SRC Executives</span>
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#1B4F72] transition-colors">
                  President Dashboard Login
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Access the administrative dashboard to review pending requests, oversee the weekly schedule, and manage messages.
                </p>
                <span className="inline-flex items-center text-xs font-medium text-[#E8A020] mt-4 gap-1">
                  President Log In <ArrowRight className="h-3 w-3 translate-x-0 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>

            <div className="text-center pt-2">
              <p className="text-xs text-slate-400">
                Universiti Malaysia Sabah • MPP Portal v1.0
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-white border border-[#E4E8EF] p-8 rounded-2xl shadow-md relative"
          >
            {/* Back to selection */}
            <button
              id="back-to-portal-type"
              onClick={() => setIsPresidentMode(false)}
              className="absolute top-4 right-4 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              ← Back
            </button>

            <div className="mb-6 flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#1B4F72]" />
              <h2 className="text-xl font-bold text-slate-900">President Login</h2>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="email-input">
                  Official Email
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                    placeholder="e.g. president@ums.edu.my"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="password-input">
                  Access Key / Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1B4F72] focus:ring-1 focus:ring-[#1B4F72] bg-slate-50"
                    placeholder="Enter password"
                    required
                  />
                </div>
              </div>

              <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-xs text-amber-800">
                <span className="font-semibold block mb-0.5">Prototype Login Info:</span>
                <div>Email: <code className="font-mono font-bold bg-white px-1 py-0.2 rounded border border-amber-200">president@ums.edu.my</code></div>
                <div className="mt-0.5">Password: <code className="font-mono font-bold bg-white px-1 py-0.2 rounded border border-amber-200">123456</code></div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1B4F72] hover:bg-[#153e5a] text-white py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors flex justify-center items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Access Dashboard'
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsPresidentMode(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors"
              >
                Cancel
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
