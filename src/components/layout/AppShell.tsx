import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  FileText,
  LogOut,
  Mail,
  NotebookPen,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { useOps } from '../../context/OpsContext';
import type { AppTab } from '../../types';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onSelectTab, children }) => {
  const {
    mode,
    session,
    isAdmin,
    syncing,
    dbError,
    refreshLiveData,
    switchDemoAccount,
    signOut,
    resetDemoData,
    toast,
    updates,
    events,
    meetings,
    mails,
    reports,
    transactions,
  } = useOps();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!session) return null;

  const navItems: {
    id: AppTab;
    label: string;
    short: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'today', label: 'Today', short: 'Today', icon: Sun },
    { id: 'events', label: 'Events', short: 'Events', icon: CalendarDays },
    { id: 'minutes', label: 'Minutes', short: 'Minutes', icon: NotebookPen },
    { id: 'mail', label: 'Mail Studio', short: 'Mail', icon: Mail },
    { id: 'reports', label: 'Reports & Pad', short: 'Pad', icon: FileText },
    { id: 'ledger', label: 'Ledger', short: 'Ledger', icon: Wallet },
  ];

  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Global Quick Search Results
  const q = query.trim().toLowerCase();
  const searchResults = q
    ? [
        ...events
          .filter(
            (ev) =>
              ev.title.toLowerCase().includes(q) ||
              ev.venue.toLowerCase().includes(q) ||
              ev.description.toLowerCase().includes(q)
          )
          .map((ev) => ({ tab: 'events' as AppTab, tag: 'Event', title: ev.title })),
        ...meetings
          .filter((m) => m.title.toLowerCase().includes(q) || m.minutes_body.toLowerCase().includes(q))
          .map((m) => ({ tab: 'minutes' as AppTab, tag: 'Minute', title: m.title })),
        ...mails
          .filter((m) => m.title.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q))
          .map((m) => ({ tab: 'mail' as AppTab, tag: 'Mail', title: m.title })),
        ...reports
          .filter((r) => r.title.toLowerCase().includes(q) || r.subject_line.toLowerCase().includes(q))
          .map((r) => ({ tab: 'reports' as AppTab, tag: 'Pad PDF', title: r.title || r.doc_type })),
        ...transactions
          .filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.notes.toLowerCase().includes(q) ||
              t.event_tag.toLowerCase().includes(q) ||
              t.trx_id.toLowerCase().includes(q)
          )
          .map((t) => ({ tab: 'ledger' as AppTab, tag: 'Ledger', title: `${t.title} (${t.event_tag})` })),
        ...updates
          .filter((u) => u.title.toLowerCase().includes(q) || u.body.toLowerCase().includes(q))
          .map((u) => ({ tab: 'today' as AppTab, tag: 'Update', title: u.title })),
      ].slice(0, 8)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf8] text-[#1c2430] pb-20 md:pb-0">
      {/* Minimal Editorial Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2">
          {/* Official Brand Lockup */}
          <button
            onClick={() => handleNav(isAdmin ? 'today' : 'ledger')}
            className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
          >
            <div className="h-9 sm:h-10 px-1.5 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center group-hover:border-[#f39c12] transition shrink-0 overflow-hidden">
              <img
                src="/logos/ieee-cs-pusbc.png"
                alt="IEEE CS PUSBC"
                className="h-8 sm:h-9 w-auto object-contain scale-125"
              />
            </div>
            <div className="leading-tight min-w-0 hidden sm:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#e67e22] truncate">
                IEEE CS PUSBC
              </p>
              <p className="text-xs sm:text-sm font-extrabold text-[#1c2430] truncate">
                Chapter Studio
              </p>
            </div>
          </button>

          {/* Center Minimal Pill Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-0.5 bg-[#f3f3ef] p-1 rounded-2xl border border-slate-200/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#1c2430] shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-[#1c2430]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#e67e22]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utilities: Search + 2-Login Switcher/Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#f3f3ef] hover:bg-slate-200/70 text-slate-600 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              title="Quick Search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[11px] text-slate-400">Ctrl K</span>
            </button>

            {mode === 'demo' ? (
              <div className="flex items-center gap-0.5 sm:gap-1 bg-amber-50 border border-amber-200/80 rounded-xl p-0.5 sm:p-1">
                <button
                  onClick={() => switchDemoAccount('admin')}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition cursor-pointer ${
                    isAdmin ? 'cs-gradient text-white shadow-xs' : 'text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  Admin
                </button>
                <button
                  onClick={() => switchDemoAccount('treasurer')}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition cursor-pointer ${
                    !isAdmin ? 'cs-gradient text-white shadow-xs' : 'text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  Treasurer
                </button>
                <button
                  onClick={resetDemoData}
                  title="Reset Demo Data"
                  className="hidden sm:inline-flex p-1 rounded-lg text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3 text-[#e67e22]" />
                  {isAdmin ? 'Chair / Admin' : 'Treasurer'}
                </span>
                <button
                  onClick={refreshLiveData}
                  disabled={syncing}
                  title="Sync Database"
                  className="p-2 rounded-xl bg-[#f3f3ef] hover:bg-slate-200 text-slate-600 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-[#e67e22]' : ''}`} />
                </button>
                <button
                  onClick={signOut}
                  title="Sign Out"
                  className="p-2 rounded-xl bg-[#f3f3ef] hover:bg-red-50 hover:text-red-600 text-slate-600 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {dbError && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
            <strong>Database Sync Notice:</strong> {dbError}
          </div>
        )}
        {children}
      </main>

      {/* Institutional Official Logos Footer */}
      <footer className="border-t border-slate-200/70 bg-white/75 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src="/logos/premier-university.jpg"
              alt="Premier University"
              className="h-8 w-auto object-contain"
            />
            <span className="h-5 w-px bg-slate-200" />
            <img
              src="/logos/ieee-pusb.jpg"
              alt="IEEE PU SB"
              className="h-7 w-auto object-contain"
            />
            <span className="h-5 w-px bg-slate-200" />
            <img
              src="/logos/ieee-cs-pusbc.png"
              alt="IEEE CS PUSBC"
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-[11px] text-slate-500 text-center sm:text-right">
            IEEE Computer Society Premier University Student Branch Chapter · Chattogram, Bangladesh
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Nav (6 clean icons) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 py-1.5 grid grid-cols-6 gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[9px] font-semibold transition ${
                active ? 'text-[#e67e22] bg-amber-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Quick Search Modal (Ctrl + K) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-100">
              <Search className="w-4 h-4 text-[#e67e22]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, minutes, mail templates, reports, or transactions..."
                className="flex-1 text-sm focus:outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {!q ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Type to jump to any event, note, meeting, mail, report, or bKash TrxID.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No matching items found.</p>
              ) : (
                searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      handleNav(res.tab);
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-amber-50 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-[#1c2430] truncate">{res.title}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {res.tag}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 cs-ink-gradient text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#f39c12]/40 text-xs font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#f39c12]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
