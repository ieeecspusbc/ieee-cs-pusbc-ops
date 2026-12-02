import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  Copy,
  Megaphone,
  Pin,
  Plus,
  Trash2,
  Video,
  Wallet,
  Palette,
  ClipboardList,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { canPostDirectives, ROLE_META } from '../lib/permissions';
import {
  buildDirectiveWhatsAppText,
  buildMeetingWhatsAppText,
  formatBdt,
  formatDateTime,
} from '../lib/whatsappFormat';
import type { AppTab, PriorityLevel } from '../types';

export const DeskPage: React.FC<{ onNavigate: (tab: AppTab) => void }> = ({ onNavigate }) => {
  const {
    currentUser,
    directives,
    meetings,
    rsvps,
    events,
    creativeAssets,
    financeItems,
    tasksIssues,
    profiles,
    getMemberName,
    addDirective,
    toggleAckDirective,
    deleteDirective,
    setRsvp,
    notify,
  } = useOps();

  const [showNewDirective, setShowNewDirective] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('urgent');
  const [isPinned, setIsPinned] = useState(true);
  const [targetRole, setTargetRole] = useState('all');

  if (!currentUser) return null;

  const canPost = canPostDirectives(currentUser.role);
  const nextMeeting = meetings.find((m) => m.status === 'scheduled' || m.status === 'live');
  const myNextRsvp = nextMeeting
    ? rsvps.find((r) => r.meeting_id === nextMeeting.id && r.user_id === currentUser.id)
    : undefined;
  const nextMeetingGoing = nextMeeting
    ? rsvps.filter((r) => r.meeting_id === nextMeeting.id && r.rsvp_status === 'going').length
    : 0;

  const readyToPost = creativeAssets.filter((a) => a.status === 'approved');
  const inDesign = creativeAssets.filter((a) =>
    ['requested', 'in_design', 'revision_needed'].includes(a.status)
  );
  const pendingFinance = financeItems.filter(
    (f) => f.status === 'pending_verify' || f.status === 'verified'
  );
  const myOpenItems = tasksIssues.filter(
    (t) =>
      t.status !== 'resolved' &&
      (t.assigned_to === currentUser.id ||
        t.assigned_role === currentUser.role ||
        ['chairperson', 'vice_chair', 'general_secretary'].includes(currentUser.role))
  );

  const totalCollected = financeItems
    .filter((f) => f.entry_type === 'income' && f.status === 'approved')
    .reduce((sum, f) => sum + f.actual_bdt, 0);
  const totalSpent = financeItems
    .filter((f) => f.entry_type === 'expense' && f.status !== 'rejected')
    .reduce((sum, f) => sum + (f.actual_bdt || f.estimated_bdt), 0);

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => notify(`${label} copied for WhatsApp!`));
  };

  const handleCreateDirective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addDirective({
      title: title.trim(),
      body: body.trim(),
      priority,
      is_pinned: isPinned,
      target_roles: [targetRole],
      linked_meeting_id: null,
    });
    setTitle('');
    setBody('');
    setShowNewDirective(false);
  };

  const activeCount = profiles.filter((p) => p.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${ROLE_META[currentUser.role].bg} ${ROLE_META[currentUser.role].color}`}
          >
            {ROLE_META[currentUser.role].label} Desk
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2c3e50] mt-1">
            Welcome back, {currentUser.full_name.split(' ')[0]}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {ROLE_META[currentUser.role].description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canPost && (
            <button
              onClick={() => setShowNewDirective((v) => !v)}
              className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" /> Post Order / Notice
            </button>
          )}
          <button
            onClick={() => onNavigate('issues')}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs sm:text-sm font-semibold text-[#2c3e50] flex items-center gap-2 cursor-pointer transition"
          >
            <Plus className="w-4 h-4 text-[#e67e22]" /> Report Issue / Update
          </button>
        </div>
      </div>

      {/* Next Meeting Live Banner */}
      {nextMeeting && (
        <div className="cs-slate-gradient text-white rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#f39c12]/15 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#f39c12]">
                <span className="w-2 h-2 rounded-full bg-[#f39c12] animate-pulse" />
                Upcoming Chapter Meeting · {formatDateTime(nextMeeting.scheduled_at)}
              </div>
              <h3 className="text-lg sm:text-xl font-bold leading-snug">{nextMeeting.title}</h3>
              <p className="text-xs text-slate-300">
                {nextMeetingGoing}/{activeCount} confirmed going ·{' '}
                {nextMeeting.mode === 'google_meet' ? 'Google Meet' : nextMeeting.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {nextMeeting.meet_link && (
                <a
                  href={nextMeeting.meet_link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2"
                >
                  <Video className="w-4 h-4" /> Join Google Meet
                </a>
              )}
              <button
                onClick={() => setRsvp(nextMeeting.id, 'going')}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  myNextRsvp?.rsvp_status === 'going'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {myNextRsvp?.rsvp_status === 'going' ? '✓ Going' : 'Confirm Going'}
              </button>
              <button
                onClick={() =>
                  copyText(
                    buildMeetingWhatsAppText(nextMeeting, getMemberName(nextMeeting.created_by)),
                    'Meeting notice'
                  )
                }
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> WhatsApp Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Post Directive Form */}
      {showNewDirective && canPost && (
        <form onSubmit={handleCreateDirective} className="cs-card cs-card-accent p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2c3e50] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#e67e22]" /> Broadcast Official Chapter Directive
            </h3>
            <button
              type="button"
              onClick={() => setShowNewDirective(false)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline (e.g., Today's Meeting at 11:00 PM on Google Meet)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write clear instructions, Google Meet link, deadlines, or role expectations..."
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="critical">🚨 Critical / Urgent Order</option>
              <option value="urgent">⚡ Important Notice</option>
              <option value="normal">📣 Normal Update</option>
            </select>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="all">Target: All Committee Members</option>
              <option value="graphics_designer">Target: Graphics Designer</option>
              <option value="social_media">Target: Social Media</option>
              <option value="treasurer">Target: Treasurer</option>
              <option value="general_secretary">Target: General Secretary</option>
              <option value="public_relations">Target: Public Relations</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="accent-[#f39c12]"
              />
              Pin to top of Command Feed
            </label>
            <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
              Publish Directive
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          onClick={() => onNavigate('events')}
          className="cs-card p-4 text-left hover:border-[#f39c12]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active Events</span>
            <CalendarClock className="w-4 h-4 text-[#e67e22]" />
          </div>
          <p className="text-2xl font-extrabold text-[#2c3e50] mt-2 tabular-nums">
            {events.filter((e) => e.status !== 'completed').length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">{events.length} total in 2026</p>
        </button>

        <button
          onClick={() => onNavigate('creative')}
          className="cs-card p-4 text-left hover:border-[#f39c12]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Ready to Post</span>
            <Palette className="w-4 h-4 text-pink-500" />
          </div>
          <p className="text-2xl font-extrabold text-[#2c3e50] mt-2 tabular-nums">
            {readyToPost.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">{inDesign.length} in graphics queue</p>
        </button>

        <button
          onClick={() => onNavigate('finance')}
          className="cs-card p-4 text-left hover:border-[#f39c12]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Chapter Funds</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2 tabular-nums">
            {formatBdt(totalCollected - totalSpent)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {pendingFinance.length} pending verify/approve
          </p>
        </button>

        <button
          onClick={() => onNavigate('issues')}
          className="cs-card p-4 text-left hover:border-[#f39c12]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Open Tasks & Issues</span>
            <ClipboardList className="w-4 h-4 text-[#0066cc]" />
          </div>
          <p className="text-2xl font-extrabold text-[#2c3e50] mt-2 tabular-nums">
            {myOpenItems.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Actionable for your role</p>
        </button>
      </div>

      {/* Main Split: Command Feed + Role Focus Queue */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Command Directives */}
        <div className="lg:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#2c3e50] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#e67e22]" /> Official Directives & Orders
            </h3>
            <span className="text-xs text-slate-500">{directives.length} notices</span>
          </div>

          {directives.map((d) => {
            const acked = d.acknowledged_by.includes(currentUser.id);
            return (
              <div
                key={d.id}
                className={`cs-card p-5 space-y-3 ${d.is_pinned ? 'cs-card-accent' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {d.is_pinned && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          d.priority === 'critical'
                            ? 'bg-red-100 text-red-700'
                            : d.priority === 'urgent'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {d.priority}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(d.created_at)}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#2c3e50]">{d.title}</h4>
                  </div>
                  {canPost && (
                    <button
                      onClick={() => deleteDirective(d.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Delete directive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {d.body}
                </p>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Posted by <strong className="text-slate-700">{getMemberName(d.created_by)}</strong>{' '}
                    · {d.acknowledged_by.length} acknowledged
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        copyText(buildDirectiveWhatsAppText(d, getMemberName(d.created_by)), 'Directive')
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> WhatsApp
                    </button>
                    <button
                      onClick={() => toggleAckDirective(d.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
                        acked
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#2c3e50] text-white hover:bg-[#34495e]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {acked ? 'Acknowledged' : 'Mark Seen'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Role-Filtered Action Queue */}
        <div className="space-y-4">
          <div className="cs-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#2c3e50]">Needs Your Action</h3>
              <button
                onClick={() => onNavigate('issues')}
                className="text-xs font-semibold text-[#e67e22] flex items-center gap-1 cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {myOpenItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                You are all caught up! No pending items.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myOpenItems.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onNavigate('issues')}
                    className="p-3 rounded-xl bg-[#f8f9fb] hover:bg-amber-50/70 border border-slate-100 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#e67e22]">
                        {item.kind.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 capitalize">
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#2c3e50] mt-1">{item.title}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Role-Specific Shortcut Card */}
          <div className="cs-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#2c3e50]">Quick Role Shortcuts</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('creative')}
                className="w-full p-3 rounded-xl bg-amber-50/80 hover:bg-amber-100/70 border border-amber-200/70 text-left flex items-center justify-between cursor-pointer transition"
              >
                <div>
                  <p className="text-xs font-bold text-[#2c3e50]">Designs & Social Queue</p>
                  <p className="text-[11px] text-slate-600">
                    {readyToPost.length} approved for Social · {inDesign.length} with Graphics
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#e67e22]" />
              </button>
              <button
                onClick={() => onNavigate('meetings')}
                className="w-full p-3 rounded-xl bg-blue-50/70 hover:bg-blue-100/60 border border-blue-200/70 text-left flex items-center justify-between cursor-pointer transition"
              >
                <div>
                  <p className="text-xs font-bold text-[#2c3e50]">Meetings & GS Minutes</p>
                  <p className="text-[11px] text-slate-600">
                    RSVPs, Google Meet links & MoM docs
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0066cc]" />
              </button>
              <button
                onClick={() => onNavigate('finance')}
                className="w-full p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/60 border border-emerald-200/70 text-left flex items-center justify-between cursor-pointer transition"
              >
                <div>
                  <p className="text-xs font-bold text-[#2c3e50]">Treasurer Budget & Fees</p>
                  <p className="text-[11px] text-slate-600">
                    Event costings, bKash/Nagad fees & receipts
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
