import React, { useState } from 'react';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  ListTodo,
  MapPin,
  Save,
  Video,
  XCircle,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { canManageMeetings, ROLE_META } from '../lib/permissions';
import { buildMeetingWhatsAppText, formatDateTime } from '../lib/whatsappFormat';
import type { ChapterRole, MeetingMode, RsvpStatus } from '../types';

export const MeetingsPage: React.FC = () => {
  const {
    currentUser,
    meetings,
    rsvps,
    profiles,
    getMemberName,
    addMeeting,
    updateMeetingMom,
    setRsvp,
    toggleAttendance,
    addTaskIssue,
    notify,
  } = useOps();

  const [selectedId, setSelectedId] = useState<string>(meetings[0]?.id || '');
  const [showNew, setShowNew] = useState(false);

  // New Meeting form
  const [title, setTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('2026-12-03T23:00');
  const [mode, setMode] = useState<MeetingMode>('google_meet');
  const [meetLink, setMeetLink] = useState('https://meet.google.com/');
  const [location, setLocation] = useState('Academic Building #4, Hazari Lane');
  const [agendaText, setAgendaText] = useState('');
  const [alsoPostDirective, setAlsoPostDirective] = useState(true);

  // RSVP reason & MoM editor
  const [rsvpReason, setRsvpReason] = useState('');
  const [momDraft, setMomDraft] = useState<string | null>(null);
  const [actionTitle, setActionTitle] = useState('');
  const [actionRole, setActionRole] = useState<ChapterRole>('general_secretary');

  if (!currentUser) return null;

  const canEdit = canManageMeetings(currentUser.role);
  const activeMeeting = meetings.find((m) => m.id === selectedId) || meetings[0];
  const activeMembers = profiles.filter((p) => p.status === 'active');

  const meetingRsvps = activeMeeting
    ? rsvps.filter((r) => r.meeting_id === activeMeeting.id)
    : [];
  const myRsvp = meetingRsvps.find((r) => r.user_id === currentUser.id);

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const agenda = agendaText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    addMeeting({
      title: title.trim(),
      scheduled_at: new Date(scheduledAt).toISOString(),
      mode,
      meet_link: mode !== 'in_person' ? meetLink.trim() : undefined,
      location: mode !== 'google_meet' ? location.trim() : 'Google Meet (Online)',
      agenda,
      status: 'scheduled',
      alsoPostDirective,
    });
    setTitle('');
    setAgendaText('');
    setShowNew(false);
  };

  const handleSelectMeeting = (id: string) => {
    setSelectedId(id);
    setMomDraft(null);
  };

  const handleRsvp = (status: RsvpStatus) => {
    if (!activeMeeting) return;
    setRsvp(activeMeeting.id, status, status === 'going' ? '' : rsvpReason);
  };

  const handleCreateActionItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMeeting || !actionTitle.trim()) return;
    addTaskIssue({
      kind: 'task',
      title: actionTitle.trim(),
      description: `Action item from meeting: ${activeMeeting.title}`,
      meeting_id: activeMeeting.id,
      priority: 'normal',
      status: 'open',
      assigned_role: actionRole,
    });
    setActionTitle('');
  };

  const copyWhatsApp = () => {
    if (!activeMeeting) return;
    navigator.clipboard
      .writeText(buildMeetingWhatsAppText(activeMeeting, getMemberName(activeMeeting.created_by)))
      .then(() => notify('Meeting invite copied for WhatsApp!'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2c3e50]">Meetings & Minutes (MoM)</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Schedule Google Meet / Campus syncs, confirm RSVPs, and document official decisions.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowNew((v) => !v)}
            className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" /> Schedule Meeting
          </button>
        )}
      </div>

      {/* Schedule Meeting Form */}
      {showNew && canEdit && (
        <form onSubmit={handleCreateMeeting} className="cs-card cs-card-accent p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#2c3e50]">Schedule New Chapter Meeting</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Meeting Title (e.g., Weekly ExCom Sync)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as MeetingMode)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="google_meet">Google Meet (Online)</option>
                <option value="in_person">In-Person (Campus)</option>
                <option value="hybrid">Hybrid (Campus + Meet)</option>
              </select>
            </div>
            {mode !== 'in_person' && (
              <input
                value={meetLink}
                onChange={(e) => setMeetLink(e.target.value)}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            )}
            {mode !== 'google_meet' && (
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Room / Building"
                className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            )}
            <textarea
              rows={3}
              value={agendaText}
              onChange={(e) => setAgendaText(e.target.value)}
              placeholder="Agenda items (one per line)..."
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={alsoPostDirective}
                onChange={(e) => setAlsoPostDirective(e.target.checked)}
                className="accent-[#f39c12]"
              />
              Also post pinned Directive on Home Desk
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
                Create Meeting
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Meeting List */}
        <div className="space-y-3">
          {meetings.map((m) => {
            const goingCount = rsvps.filter(
              (r) => r.meeting_id === m.id && r.rsvp_status === 'going'
            ).length;
            const selected = activeMeeting?.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => handleSelectMeeting(m.id)}
                className={`w-full text-left cs-card p-4 transition cursor-pointer ${
                  selected ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : 'hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#e67e22]">{formatDateTime(m.scheduled_at)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase text-[10px]">
                    {m.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#2c3e50] mt-1.5">{m.title}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {goingCount} confirmed · {m.agenda.length} agenda items
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Meeting Workspace */}
        {activeMeeting && (
          <div className="lg:col-span-2 space-y-5">
            <div className="cs-card cs-card-accent p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#e67e22]">
                    {formatDateTime(activeMeeting.scheduled_at)}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#2c3e50] mt-0.5">
                    {activeMeeting.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {activeMeeting.location || 'Online via Google Meet'} · Called by{' '}
                    <strong>{getMemberName(activeMeeting.created_by)}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeMeeting.meet_link && (
                    <a
                      href={activeMeeting.meet_link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-cs-primary px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Video className="w-3.5 h-3.5" /> Join Meet
                    </a>
                  )}
                  <button
                    onClick={copyWhatsApp}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> WhatsApp Copy
                  </button>
                </div>
              </div>

              {/* Agenda */}
              {activeMeeting.agenda.length > 0 && (
                <div className="bg-[#f8f9fb] rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Meeting Agenda
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                    {activeMeeting.agenda.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Your RSVP Box */}
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2.5">
                <p className="text-xs font-bold text-[#2c3e50]">
                  Your Confirmation ({currentUser.full_name}):
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleRsvp('going')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      myRsvp?.rsvp_status === 'going'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Going
                  </button>
                  <button
                    onClick={() => handleRsvp('late')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      myRsvp?.rsvp_status === 'late'
                        ? 'bg-amber-500 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> Joining Late
                  </button>
                  <button
                    onClick={() => handleRsvp('absent')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      myRsvp?.rsvp_status === 'absent'
                        ? 'bg-red-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-red-400'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" /> Can&apos;t Attend
                  </button>
                  <input
                    value={rsvpReason}
                    onChange={(e) => setRsvpReason(e.target.value)}
                    placeholder="Optional note (e.g., exam / joining 10m late)"
                    className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Live Confirmations & Attendance Sheet (General Secretary Desk) */}
            <div className="cs-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#2c3e50]">
                  Member Confirmations & Attendance
                </h4>
                <span className="text-xs text-slate-500">
                  {meetingRsvps.filter((r) => r.rsvp_status === 'going').length} Going ·{' '}
                  {meetingRsvps.filter((r) => r.attended).length} Present
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {activeMembers.map((member) => {
                  const rsvp = meetingRsvps.find((r) => r.user_id === member.id);
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#f8f9fb] border border-slate-100"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#2c3e50] truncate">
                          {member.full_name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {ROLE_META[member.role].short}
                          {rsvp?.reason ? ` · "${rsvp.reason}"` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            rsvp?.rsvp_status === 'going'
                              ? 'bg-emerald-100 text-emerald-700'
                              : rsvp?.rsvp_status === 'late'
                                ? 'bg-amber-100 text-amber-800'
                                : rsvp?.rsvp_status === 'absent'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {rsvp ? rsvp.rsvp_status : 'No RSVP'}
                        </span>
                        {canEdit && (
                          <button
                            onClick={() => toggleAttendance(activeMeeting.id, member.id)}
                            title="Mark Attended"
                            className={`w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer ${
                              rsvp?.attended
                                ? 'bg-[#2c3e50] text-white'
                                : 'bg-white border border-slate-300 text-slate-400 hover:border-[#2c3e50]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General Secretary Minutes of Meeting (MoM) & Action Item Generator */}
            <div className="cs-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#2c3e50] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0066cc]" /> Minutes of Meeting (MoM)
                </h4>
                {canEdit && (
                  <button
                    onClick={() =>
                      updateMeetingMom(
                        activeMeeting.id,
                        momDraft ?? activeMeeting.mom_markdown,
                        'completed'
                      )
                    }
                    className="btn-cs-primary px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save MoM
                  </button>
                )}
              </div>

              {canEdit ? (
                <textarea
                  rows={6}
                  value={momDraft ?? activeMeeting.mom_markdown}
                  onChange={(e) => setMomDraft(e.target.value)}
                  placeholder="Write official Minutes of Meeting, decisions taken, deadlines..."
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-sm font-mono bg-[#f8f9fb] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
              ) : (
                <div className="p-4 rounded-xl bg-[#f8f9fb] text-sm text-slate-700 whitespace-pre-line">
                  {activeMeeting.mom_markdown ||
                    'Minutes have not been published by the General Secretary yet.'}
                </div>
              )}

              {canEdit && (
                <form
                  onSubmit={handleCreateActionItem}
                  className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 items-center"
                >
                  <ListTodo className="w-4 h-4 text-[#e67e22] shrink-0" />
                  <input
                    value={actionTitle}
                    onChange={(e) => setActionTitle(e.target.value)}
                    placeholder="Convert a meeting decision into an assigned task..."
                    className="flex-1 min-w-[200px] rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <select
                    value={actionRole}
                    onChange={(e) => setActionRole(e.target.value as ChapterRole)}
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs bg-white font-semibold"
                  >
                    <option value="general_secretary">Gen. Sec.</option>
                    <option value="treasurer">Treasurer</option>
                    <option value="graphics_designer">Graphics</option>
                    <option value="social_media">Social Media</option>
                    <option value="public_relations">PR</option>
                    <option value="volunteer">Volunteer</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#2c3e50] text-white text-xs font-semibold cursor-pointer hover:bg-[#34495e]"
                  >
                    Assign Task
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
