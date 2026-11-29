import React, { useState } from 'react';
import { ChevronLeft, Compass, AlertCircle, Lock, Mail } from 'lucide-react';
import { loadAllAccounts } from '../utils/schedule';

interface AuthScreenProps {
  mode: 'login' | 'signup';
  setMode: (mode: 'login' | 'signup') => void;
  onBack: () => void;
  onAuthSuccess: (
    mode: 'login' | 'signup',
    form: { fullName: string; email: string; password: string; college: string }
  ) => void;
}

export default function AuthScreen({ mode, setMode, onBack, onAuthSuccess }: AuthScreenProps) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    agree: true,
    remember: true,
  });
  const [error, setError] = useState('');

  const handlePasswordChange = (field: 'password' | 'confirmPassword', raw: string) => {
    // Allow up to 6 digits cleanly for the 6-digit password requirement
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 6);
    setForm((prev) => ({ ...prev, [field]: digitsOnly }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = form.email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email ID.');
      return;
    }

    if (!/^\d{6}$/.test(form.password)) {
      setError('Password must be exactly a 6-digit number (e.g. 482910).');
      return;
    }

    const existingAccounts = loadAllAccounts();

    if (mode === 'signup') {
      if (!form.fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('The two 6-digit passwords do not match.');
        return;
      }
      if (!form.agree) {
        setError('Please accept the Terms of Service and Privacy Policy.');
        return;
      }
      if (existingAccounts[cleanEmail]) {
        setError('An account with this email ID already exists. Please switch to Login.');
        return;
      }
      onAuthSuccess('signup', {
        fullName: form.fullName.trim(),
        email: cleanEmail,
        password: form.password,
        college: form.college.trim(),
      });
    } else {
      const saved = existingAccounts[cleanEmail];
      if (saved && saved.password !== form.password) {
        setError('Incorrect 6-digit password for this email ID.');
        return;
      }
      onAuthSuccess('login', {
        fullName: saved?.data?.profile?.fullName || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: form.password,
        college: saved?.data?.profile?.college || '',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8F7F4]">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#1E1E1E] mb-6 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </button>

        {/* Segmented Login / Sign Up Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F8F7F4] border border-neutral-200 mb-6">
          <button
            type="button"
            onClick={() => {
              setError('');
              setMode('login');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-[#1E1E1E] text-white' : 'text-neutral-600 hover:text-[#1E1E1E]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              setMode('signup');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'signup' ? 'bg-[#1E1E1E] text-white' : 'text-neutral-600 hover:text-[#1E1E1E]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="w-9 h-9 rounded-xl bg-[#1E1E1E] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-amber-400" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1E1E]">
            {mode === 'signup' ? 'Create Student Account' : 'Sign In to PathPilot'}
          </h1>
        </div>
        <p className="text-xs text-neutral-500 mb-6">
          {mode === 'signup'
            ? 'Create your account with your details and a 6-digit password.'
            : 'Enter your email ID and 6-digit password to access your dashboard.'}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1E1E1E] mb-1">Full Name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E1E1E] mb-1">College / University</label>
                <input
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  placeholder="Enter your college or university"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-[#1E1E1E] mb-1">Email ID</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email ID"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-[#1E1E1E]">6-Digit Password</label>
              <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                {form.password.length}/6 digits
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={form.password}
                onChange={(e) => handlePasswordChange('password', e.target.value)}
                placeholder="Enter 6-digit password"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {mode === 'signup' ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#1E1E1E]">Confirm 6-Digit Password</label>
                  <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                    {form.confirmPassword.length}/6 digits
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    placeholder="Re-enter 6-digit password"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                  className="accent-amber-600"
                />
                I accept the Terms of Service and Privacy Policy
              </label>
            </>
          ) : (
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                  className="accent-amber-600"
                />
                Keep me signed in
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#1E1E1E] text-white font-bold text-sm hover:bg-neutral-800 transition-colors cursor-pointer mt-2"
          >
            {mode === 'signup' ? 'Create Account & Continue' : 'Login'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-neutral-100 text-center">
          <p className="text-xs text-neutral-500">
            {mode === 'signup' ? 'Already have an account?' : "Don't have an account yet?"}{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode(mode === 'signup' ? 'login' : 'signup');
              }}
              className="font-bold text-amber-700 hover:underline cursor-pointer"
            >
              {mode === 'signup' ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
