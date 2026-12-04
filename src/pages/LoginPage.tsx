import React, { useState } from 'react';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useOps } from '../context/OpsContext';

/**
 * Strictly 2-Login Private Access Screen (Chair/Admin & Treasurer).
 * Displays all 3 official institutional logos (Premier University, IEEE PU SB, IEEE CS PUSBC).
 */
export const LoginPage: React.FC = () => {
  const { signInEmail } = useOps();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const err = await signInEmail(email.trim(), password);
      if (err) setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#fafaf8]">
      <div className="min-card max-w-md w-full p-8 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 cs-gradient" />

        {/* Official Co-Branded Logos */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-center gap-4 pb-2 border-b border-slate-100">
            <img
              src="/logos/premier-university.jpg"
              alt="Premier University"
              className="h-10 w-auto object-contain"
            />
            <span className="h-7 w-px bg-slate-200" />
            <img
              src="/logos/ieee-pusb.jpg"
              alt="IEEE Premier University Student Branch"
              className="h-9 w-auto object-contain"
            />
          </div>

          <div className="text-center space-y-1.5">
            <img
              src="/logos/ieee-cs-pusbc.png"
              alt="IEEE CS PUSBC"
              className="h-16 w-auto mx-auto object-contain"
            />
            <h1 className="text-xl font-extrabold text-[#1c2430]">Chapter Studio</h1>
            <p className="text-xs text-slate-500">
              Private Executive Workspace · Admin &amp; Treasurer Login
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Official Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ieeecspusbc@gmail.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full btn-cs py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3" /> Restricted to Chair/Admin &amp; Treasurer accounts
        </p>
      </div>
    </div>
  );
};
