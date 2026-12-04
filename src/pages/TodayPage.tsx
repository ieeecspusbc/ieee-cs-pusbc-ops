import React, { useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Copy,
  FileText,
  Globe,
  NotebookPen,
  Pin,
  Plus,
  Trash2,
  Video,
  Wallet,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import {
  buildUpdateWhatsAppText,
  formatBdt,
  formatDateTime,
} from '../lib/whatsappFormat';
import type { AppTab, DailyUpdate } from '../types';

const QUICK_LINKS = [
  { label: 'ieeepusb.org/cs', url: 'https://ieeepusb.org/cs' },
  { label: 'Facebook Page', url: 'https://www.facebook.com/IEEECS.PUSBC/' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/ieee-cs-pusbc/' },
  { label: 'YouTube', url: 'https://youtube.com/@IEEECSPremierUniversitySBC' },
  { label: 'IEEE vTools', url: 'https://events.vtools.ieee.org/' },
  { label: 'Gmail', url: 'https://mail.google.com/' },
];

export const TodayPage: React.FC<{ onNavigate: (tab: AppTab) => void }> = ({ onNavigate }) => {
  const {
    session,
    isAdmin,
    updates,
    events,
    meetings,
    reports,
    transactions,
    addUpdate,
    toggleUpdateDone,
    toggleUpdatePin,
    deleteUpdate,
    notify,
  } = useOps();

  const [updateTitle, setUpdateTitle] = useState('');
  const [updateBody, setUpdateBody] = useState('');
  const [updateTag, setUpdateTag] = useState<DailyUpdate['tag']>('general');
  const [todoText, setTodoText] = useState('');
  const [todoDue, setTodoDue] = useState('');

  if (!session) return null;

  const feedUpdates = updates
    .filter((u) => u.kind === 'update')
    .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
  const todos = updates.filter((u) => u.kind === 'todo');

  const totalIn = transactions
    .filter((t) => t.tx_type === 'income')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const totalOut = transactions
    .filter((t) => t.tx_type === 'expense')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const netBalance = totalIn - totalOut;
  const latestMeeting = meetings[0];

  const handlePostUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateTitle.trim()) return;
    addUpdate({
      kind: 'update',
      tag: updateTag,
      title: updateTitle.trim(),
      body: updateBody.trim(),
      is_pinned: updateTag === 'urgent',
      is_done: false,
    });
    setUpdateTitle('');
    setUpdateBody('');
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    addUpdate({
      kind: 'todo',
      tag: 'general',
      title: todoText.trim(),
      body: '',
      is_pinned: false,
      is_done: false,
      due_date: todoDue || null,
    });
    setTodoText('');
    setTodoDue('');
  };

  const copyWhatsApp = (u: DailyUpdate) => {
    navigator.clipboard
      .writeText(buildUpdateWhatsAppText(u))
      .then(() => notify('Update copied for WhatsApp!'));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Daily Chapter Pulse
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2430] mt-0.5">
            {isAdmin ? 'Chair Command Studio' : 'Treasurer Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isAdmin
              ? 'Day-to-day updates, meeting notes, email templates, Official Pad PDFs, and chapter balance.'
              : 'Read-only daily pulse — switch to Ledger anytime to add or update transactions.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <button
              onClick={() => onNavigate('events')}
              className="btn-cs px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5" /> Create Event
            </button>
          )}
          <button
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs font-semibold text-[#1c2430] flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#e67e22]" /> Official Pad PDF
          </button>
          <button
            onClick={() => onNavigate('ledger')}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs font-semibold text-[#1c2430] flex items-center gap-1.5 cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-600" /> Open Ledger
          </button>
        </div>
      </div>

      {/* Live Pulse Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          onClick={() => onNavigate('ledger')}
          className="min-card p-4 text-left hover:border-[#f39c12]/70 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Net Balance</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1.5 tabular-nums">
            {formatBdt(netBalance)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{transactions.length} transactions</p>
        </button>

        <button
          onClick={() => onNavigate('minutes')}
          className="min-card p-4 text-left hover:border-[#f39c12]/70 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Meeting Minutes</span>
            <NotebookPen className="w-4 h-4 text-[#e67e22]" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {meetings.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            {latestMeeting ? latestMeeting.title : 'No minutes yet'}
          </p>
        </button>

        <button
          onClick={() => onNavigate('events')}
          className="min-card p-4 text-left hover:border-[#f39c12]/70 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Chapter Events</span>
            <CalendarDays className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {events.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {events.filter((e) => e.status !== 'completed').length} active / upcoming
          </p>
        </button>

        <button
          onClick={() => onNavigate('reports')}
          className="min-card p-4 text-left hover:border-[#f39c12]/70 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Pad Documents</span>
            <FileText className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {reports.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Ready for A4 PDF download</p>
        </button>
      </div>

      {/* Latest Meeting Spotlight */}
      {latestMeeting && (
        <div className="cs-ink-gradient text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#f39c12]">
              Latest Meeting · {formatDateTime(latestMeeting.meeting_date)}
            </span>
            <h2 className="text-base sm:text-lg font-bold">{latestMeeting.title}</h2>
            <p className="text-xs text-slate-300">
              {latestMeeting.decisions.length} decisions logged · {latestMeeting.attendees.length}{' '}
              attendees
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {latestMeeting.meet_link && (
              <a
                href={latestMeeting.meet_link}
                target="_blank"
                rel="noreferrer"
                className="btn-cs px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5" /> Join Meet
              </a>
            )}
            <button
              onClick={() => onNavigate('minutes')}
              className="px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              Open Minutes
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Day-to-Day Updates Log */}
        <div className="lg:col-span-7 min-w-0 space-y-4">
          <h3 className="text-sm font-bold text-[#1c2430]">Day-to-Day Chapter Log</h3>

          {isAdmin && (
            <form onSubmit={handlePostUpdate} className="min-card p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  required
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  placeholder="Drop a quick daily update (e.g., Talked to Registrar office about Lab 2...)"
                  className="flex-1 min-w-0 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs sm:text-sm bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
                <select
                  aria-label="Update tag"
                  value={updateTag}
                  onChange={(e) => setUpdateTag(e.target.value as DailyUpdate['tag'])}
                  className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold bg-white shrink-0"
                >
                  <option value="general">General</option>
                  <option value="event">Event</option>
                  <option value="campus">Campus</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={updateBody}
                  onChange={(e) => setUpdateBody(e.target.value)}
                  placeholder="Optional extra details, notes, or next step..."
                  className="flex-1 min-w-0 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
                <button
                  type="submit"
                  className="btn-cs px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Log Update
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {feedUpdates.map((u) => (
              <div
                key={u.id}
                className={`min-card p-4 space-y-2 ${
                  u.is_pinned ? 'border-l-4 border-l-[#f39c12]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.tag === 'urgent'
                            ? 'bg-red-100 text-red-700'
                            : u.tag === 'event'
                              ? 'bg-amber-100 text-amber-800'
                              : u.tag === 'campus'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.tag}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(u.created_at)}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#1c2430]">{u.title}</h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => copyWhatsApp(u)}
                      title="Copy for WhatsApp"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#1c2430] hover:bg-slate-100 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => toggleUpdatePin(u.id)}
                          title="Pin / Unpin"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            u.is_pinned
                              ? 'text-[#e67e22] bg-amber-50'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteUpdate(u.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {u.body && <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{u.body}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Action Checklist + Official Chapter Links */}
        <div className="lg:col-span-5 min-w-0 space-y-5">
          <div className="min-card p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#1c2430]">Priority Action Checklist</h3>

            {isAdmin && (
              <form onSubmit={handleAddTodo} className="flex flex-wrap sm:flex-nowrap gap-2">
                <input
                  value={todoText}
                  onChange={(e) => setTodoText(e.target.value)}
                  placeholder="Add a quick reminder..."
                  className="flex-1 min-w-[140px] rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
                <input
                  type="date"
                  value={todoDue}
                  onChange={(e) => setTodoDue(e.target.value)}
                  className="w-28 rounded-xl border border-slate-200 px-2 py-2 text-[11px] bg-white"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#1c2430] text-white text-xs font-semibold hover:bg-[#2c3e50] cursor-pointer"
                >
                  Add
                </button>
              </form>
            )}

            <div className="space-y-2">
              {todos.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-[#fafaf8] border border-slate-100"
                >
                  <button
                    disabled={!isAdmin}
                    onClick={() => toggleUpdateDone(item.id)}
                    className={`flex items-start gap-2.5 text-left flex-1 ${
                      isAdmin ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {item.is_done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p
                        className={`text-xs font-medium ${
                          item.is_done ? 'line-through text-slate-400' : 'text-[#1c2430]'
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.due_date && (
                        <p className="text-[10px] text-[#e67e22] font-semibold mt-0.5">
                          Due {item.due_date}
                        </p>
                      )}
                    </div>
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => deleteUpdate(item.id)}
                      className="text-slate-300 hover:text-red-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Chapter Quick Links */}
          <div className="min-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#1c2430] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#e67e22]" /> Chapter Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2.5 rounded-xl bg-[#fafaf8] hover:bg-amber-50 border border-slate-100 hover:border-amber-200 text-xs font-semibold text-[#1c2430] flex items-center justify-between transition"
                >
                  <span className="truncate">{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
