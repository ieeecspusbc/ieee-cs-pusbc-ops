import React, { useState } from 'react';
import { Clock, LogIn, RefreshCw, Save, ShieldAlert, UserPlus } from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { ALL_ROLES, ROLE_META } from '../lib/permissions';
import type { ChapterRole } from '../types';

const CS_LOGO_URL =
  'https://res.cloudinary.com/dknflcbt1/image/upload/q_auto/v1752691512/cs_logo_tswsbw.png';

export const LoginPage: React.FC = () => {
  const {
    currentUser,
    signInEmail,
    signUpEmail,
    signInGoogle,
    signOut,
    updateOwnProfileRequest,
    refreshLiveData,
  } = useOps();
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [requestedRole, setRequestedRole] = useState<ChapterRole>(
    currentUser?.requested_role || 'volunteer'
  );
  const [semester, setSemester] = useState(currentUser?.semester || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (currentUser && currentUser.status === 'pending') {
    const saveDetails = async (e: React.FormEvent) => {
      e.preventDefault();
      setBusy(true);
      await updateOwnProfileRequest(requestedRole, semester.trim(), phone.trim());
      setBusy(false);
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#f8f9fb] to-[#e9ecef]">
        <div className="cs-card cs-card-accent max-w-md w-full p-7 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 flex items-center justify-center text-[#e67e22]">
              <Clock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-[#2c3e50]">Approval Pending</h2>
            <p className="text-xs text-slate-600">
              Welcome, <strong>{currentUser.full_name}</strong>! Confirm your committee role below so
              the Chairperson or General Secretary can approve your workspace access.
            </p>
          </div>

          <form onSubmit={saveDetails} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Requested Committee Role
              </label>
              <select
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value as ChapterRole)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_META[r].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Dept & Semester
                </label>
                <input
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="e.g., 6th Sem, CSE"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXX-XXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full btn-cs-primary py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> {busy ? 'Saving...' : 'Save Request Details'}
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              onClick={refreshLiveData}
              className="text-xs font-semibold text-[#0066cc] flex items-center gap-1 cursor-pointer hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Check Approval Status
            </button>
            <button
              onClick={signOut}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (isRegister) {
        const err = await signUpEmail(fullName, email, password, requestedRole);
        if (err) setError(err);
        else setInfo('Account created! Check your email or wait for Chairperson approval.');
      } else {
        const err = await signInEmail(email, password);
        if (err) setError(err);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#f8f9fb] via-white to-[#e9ecef]">
      <div className="cs-card cs-card-accent max-w-md w-full p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <img src={CS_LOGO_URL} alt="IEEE CS PUSBC" className="w-20 h-20 mx-auto object-contain" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e67e22]">
            IEEE Computer Society
          </p>
          <h1 className="text-2xl font-extrabold text-[#2c3e50]">PUSBC Ops Hub</h1>
          <p className="text-xs text-slate-500">
            Premier University Student Branch Chapter • Internal Workspace
          </p>
        </div>

        <button
          onClick={signInGoogle}
          type="button"
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <LogIn className="w-4 h-4 text-[#e67e22]" /> Continue with Google
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex-1 h-px bg-slate-200" />
          <span>or with email</span>
          <span className="flex-1 h-px bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sayeed Ibne Saif"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Committee Role
                </label>
                <select
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value as ChapterRole)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_META[r].label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@ieeepusb.org"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl btn-cs-primary text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isRegister ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            {busy ? 'Please wait...' : isRegister ? 'Request Committee Access' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          {isRegister ? 'Already have access?' : 'New committee member?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError(null);
            }}
            className="font-semibold text-[#e67e22] hover:underline cursor-pointer"
          >
            {isRegister ? 'Sign In' : 'Register Here'}
          </button>
        </p>
      </div>
    </div>
  );
};
