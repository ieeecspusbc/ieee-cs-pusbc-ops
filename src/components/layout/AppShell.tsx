import React, { useState } from 'react';
import {
  CalendarClock,
  ClipboardList,
  Compass,
  FolderKanban,
  LogOut,
  Menu,
  Palette,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useOps } from '../../context/OpsContext';
import { ROLE_META } from '../../lib/permissions';
import type { AppTab } from '../../types';

const CS_LOGO_URL =
  'https://res.cloudinary.com/dknflcbt1/image/upload/q_auto/v1752691512/cs_logo_tswsbw.png';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onSelectTab, children }) => {
  const {
    currentUser,
    profiles,
    mode,
    syncing,
    refreshLiveData,
    switchDemoUser,
    signOut,
    resetDemoData,
    toast,
    creativeAssets,
    financeItems,
    tasksIssues,
  } = useOps();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const pendingApprovalsCount =
    profiles.filter((p) => p.status === 'pending').length;
  const readyToPostCount = creativeAssets.filter((a) => a.status === 'approved').length;
  const pendingFinanceCount = financeItems.filter(
    (f) => f.status === 'pending_verify' || f.status === 'verified'
  ).length;
  const openIssuesCount = tasksIssues.filter((t) => t.status !== 'resolved').length;

  const navItems: {
    id: AppTab;
    label: string;
    short: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'desk', label: 'Home Desk', short: 'Desk', icon: Compass },
    { id: 'meetings', label: 'Meetings & MoM', short: 'Meetings', icon: CalendarClock },
    { id: 'events', label: 'Events & Sessions', short: 'Events', icon: FolderKanban },
    {
      id: 'creative',
      label: 'Designs & Social',
      short: 'Media',
      icon: Palette,
      badge: readyToPostCount > 0 ? readyToPostCount : undefined,
    },
    {
      id: 'finance',
      label: 'Budget & Fees',
      short: 'Budget',
      icon: Wallet,
      badge: pendingFinanceCount > 0 ? pendingFinanceCount : undefined,
    },
    {
      id: 'issues',
      label: 'Issues & Notes',
      short: 'Issues',
      icon: ClipboardList,
      badge: openIssuesCount > 0 ? openIssuesCount : undefined,
    },
    {
      id: 'committee',
      label: 'Committee',
      short: 'Team',
      icon: Users,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
  ];

  const roleInfo = ROLE_META[currentUser.role];
  const activeMembers = profiles.filter((p) => p.status === 'active');

  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen flex bg-[#f8f9fb] text-[#2c3e50]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 cs-slate-gradient text-white shrink-0 sticky top-0 h-screen shadow-xl">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
              <img
                src={CS_LOGO_URL}
                alt="IEEE CS PUSBC"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f39c12]">
                IEEE CS PUSBC
              </p>
              <h1 className="text-base font-extrabold leading-tight truncate">
                Chapter Ops Hub
              </h1>
              <p className="text-[11px] text-slate-300 truncate">Premier University</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'cs-gradient text-white shadow-lg shadow-orange-500/25 font-semibold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      active ? 'bg-white/25 text-white' : 'bg-[#f39c12]/20 text-[#f39c12]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="bg-white/8 rounded-xl p-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full cs-gradient flex items-center justify-center font-bold text-sm text-white shrink-0">
                {currentUser.full_name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{currentUser.full_name}</p>
                <p className="text-[11px] text-[#f39c12] font-medium truncate">{roleInfo.label}</p>
              </div>
            </div>
          </div>
          {mode === 'live' ? (
            <button
              onClick={signOut}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          ) : (
            <button
              onClick={resetDemoData}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
                aria-label="Open Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="lg:hidden flex items-center gap-2">
                <img src={CS_LOGO_URL} alt="CS" className="w-8 h-8 object-contain" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#e67e22]">
                    IEEE CS PUSBC
                  </p>
                  <p className="text-sm font-bold leading-tight">Ops Hub</p>
                </div>
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#e67e22]">
                  Connect • Collaborate • Code The Future
                </p>
                <p className="text-xs text-slate-500">
                  Signed in as <span className="font-semibold text-slate-700">{currentUser.full_name}</span> ·{' '}
                  <span className="font-semibold text-[#2c3e50]">{roleInfo.label}</span>
                </p>
              </div>
            </div>

            {/* Mode Badge & Interactive Role Switcher */}
            <div className="flex items-center gap-2">
              {mode === 'demo' ? (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#e67e22] shrink-0" />
                  <span className="hidden sm:inline text-[11px] font-semibold text-amber-900">
                    Preview Role:
                  </span>
                  <select
                    aria-label="Switch demo role"
                    value={currentUser.id}
                    onChange={(e) => switchDemoUser(e.target.value)}
                    className="text-xs font-semibold bg-white border border-amber-200 rounded-lg px-2 py-1 text-[#2c3e50] focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                  >
                    {activeMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {ROLE_META[m.role].short} — {m.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshLiveData}
                    disabled={syncing}
                    title="Sync latest updates"
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-[#e67e22]' : ''}`} />
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Live Sync
                  </span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 lg:px-8 py-6">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] cs-slate-gradient text-white flex flex-col h-full shadow-2xl">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-white rounded-xl p-1">
                  <img src={CS_LOGO_URL} alt="CS" className="w-full h-full object-contain" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#f39c12]">
                    IEEE CS PUSBC
                  </p>
                  <p className="text-sm font-bold">Ops Hub</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active ? 'cs-gradient text-white font-semibold' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              {mode === 'demo' ? (
                <button
                  onClick={() => {
                    resetDemoData();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl bg-white/10 text-xs font-medium flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                </button>
              ) : (
                <button
                  onClick={signOut}
                  className="w-full py-2 rounded-xl bg-white/10 text-xs font-medium flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 gap-1">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition ${
                active ? 'text-[#e67e22] bg-amber-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 cs-slate-gradient text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#f39c12]/40 text-xs font-semibold flex items-center gap-2.5 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#f39c12]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
