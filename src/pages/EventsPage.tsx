import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderPlus,
  Globe,
  MapPin,
  Plus,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { canManageEvents } from '../lib/permissions';
import { formatBdt, formatDateTime } from '../lib/whatsappFormat';
import type { ChapterEvent, EventCategory, MeetingMode } from '../types';

export const EventsPage: React.FC = () => {
  const {
    currentUser,
    events,
    sessions,
    financeItems,
    creativeAssets,
    getMemberName,
    addEvent,
    updateEventStatus,
    addSession,
    toggleSessionDone,
  } = useOps();

  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || '');
  const [showNewEvent, setShowNewEvent] = useState(false);

  // New Event state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('workshop');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [endDate, setEndDate] = useState('2026-12-15');
  const [venue, setVenue] = useState('Academic Building #4, Premier University');
  const [micrositeUrl, setMicrositeUrl] = useState('');
  const [formUrl, setFormUrl] = useState('');

  // New Session state
  const [showNewSession, setShowNewSession] = useState(false);
  const [sessTitle, setSessTitle] = useState('');
  const [sessMode, setSessMode] = useState<MeetingMode>('in_person');
  const [sessDate, setSessDate] = useState('2026-12-12T15:00');
  const [sessSpeaker, setSessSpeaker] = useState('');
  const [sessLoc, setSessLoc] = useState('');

  if (!currentUser) return null;
  const canEdit = canManageEvents(currentUser.role);
  const activeEvent = events.find((e) => e.id === selectedEventId) || events[0];

  const eventSessions = activeEvent
    ? sessions
        .filter((s) => s.event_id === activeEvent.id)
        .sort((a, b) => a.session_number - b.session_number)
    : [];
  const eventFinance = activeEvent
    ? financeItems.filter((f) => f.event_id === activeEvent.id)
    : [];
  const eventCreative = activeEvent
    ? creativeAssets.filter((c) => c.event_id === activeEvent.id)
    : [];

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addEvent({
      title: title.trim(),
      category,
      status: 'planning',
      description: description.trim(),
      start_date: startDate,
      end_date: endDate,
      venue: venue.trim(),
      microsite_url: micrositeUrl.trim() || undefined,
      form_url: formUrl.trim() || undefined,
      vtools_reported: false,
    });
    setTitle('');
    setDescription('');
    setMicrositeUrl('');
    setFormUrl('');
    setShowNewEvent(false);
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !sessTitle.trim()) return;
    addSession({
      event_id: activeEvent.id,
      session_number: eventSessions.length + 1,
      title: sessTitle.trim(),
      mode: sessMode,
      scheduled_at: new Date(sessDate).toISOString(),
      speaker_name: sessSpeaker.trim() || 'TBA',
      location_or_link: sessLoc.trim() || activeEvent.venue,
      completed: false,
    });
    setSessTitle('');
    setSessSpeaker('');
    setSessLoc('');
    setShowNewSession(false);
  };

  const totalEstBudget = eventFinance
    .filter((f) => f.entry_type === 'expense')
    .reduce((sum, f) => sum + f.estimated_bdt, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2c3e50]">Events & Sessions Hub</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Track bootcamps, workshops, BPC grant initiatives, session schedules & IEEE vTools reports.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowNewEvent((v) => !v)}
            className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" /> New Event / Initiative
          </button>
        )}
      </div>

      {showNewEvent && canEdit && (
        <form onSubmit={handleCreateEvent} className="cs-card cs-card-accent p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-[#2c3e50]">Create Chapter Event / Project</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event Title (e.g., CodeWar Hackathon 2026)"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
            >
              <option value="bootcamp">Bootcamp</option>
              <option value="workshop">Hands-on Workshop</option>
              <option value="seminar">Seminar / Webinar</option>
              <option value="competition">Competition / Hackathon</option>
              <option value="bpc_grant">IEEE Grant / Community Impact</option>
              <option value="other">Other</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue / Online Platform"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              value={micrositeUrl}
              onChange={(e) => setMicrositeUrl(e.target.value)}
              placeholder="Microsite URL (optional, e.g. aimlbootcamp2026.vercel.app)"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
            />
            <input
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder="Registration Form URL (optional)"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Goals, eligibility, session format..."
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewEvent(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
              Create Event
            </button>
          </div>
        </form>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Event List */}
        <div className="space-y-3">
          {events.map((ev) => {
            const selected = activeEvent?.id === ev.id;
            const sessCount = sessions.filter((s) => s.event_id === ev.id).length;
            return (
              <button
                key={ev.id}
                onClick={() => setSelectedEventId(ev.id)}
                className={`w-full text-left cs-card p-4 transition cursor-pointer ${
                  selected ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : 'hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                    {ev.category.replace('_', ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      ev.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : ev.status === 'ongoing'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {ev.status.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#2c3e50] mt-2">{ev.title}</h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  {ev.start_date} · {sessCount} session{sessCount === 1 ? '' : 's'}
                </p>
                {ev.vtools_reported && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-2">
                    <ShieldCheck className="w-3 h-3" /> IEEE vTools Reported
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Event Detail & Sessions */}
        {activeEvent && (
          <div className="lg:col-span-2 space-y-5">
            <div className="cs-card cs-card-accent p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#e67e22]">
                    {activeEvent.category.replace('_', ' ')} · Lead: {getMemberName(activeEvent.lead_id)}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#2c3e50] mt-0.5">
                    {activeEvent.title}
                  </h3>
                </div>
                {canEdit && (
                  <select
                    aria-label="Event status"
                    value={activeEvent.status}
                    onChange={(e) =>
                      updateEventStatus(activeEvent.id, e.target.value as ChapterEvent['status'])
                    }
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold bg-white"
                  >
                    <option value="planning">Planning</option>
                    <option value="registration_open">Registration Open</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{activeEvent.description}</p>

              <div className="grid sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-slate-100">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Dates</p>
                  <p className="text-xs font-semibold text-[#2c3e50] mt-0.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#e67e22]" />
                    {activeEvent.start_date} → {activeEvent.end_date}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-slate-100">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Planned Cost</p>
                  <p className="text-xs font-bold text-emerald-700 mt-0.5 tabular-nums">
                    {formatBdt(totalEstBudget)} ({eventFinance.length} items)
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-slate-100">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Design Assets</p>
                  <p className="text-xs font-bold text-[#2c3e50] mt-0.5">
                    {eventCreative.length} linked graphics
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {activeEvent.venue}
                  </span>
                  {activeEvent.microsite_url && (
                    <a
                      href={activeEvent.microsite_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#0066cc] hover:underline flex items-center gap-1"
                    >
                      <Globe className="w-3.5 h-3.5" /> Microsite <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {activeEvent.form_url && (
                    <a
                      href={activeEvent.form_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#e67e22] hover:underline flex items-center gap-1"
                    >
                      Reg. Form <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {canEdit && (
                  <button
                    onClick={() =>
                      updateEventStatus(
                        activeEvent.id,
                        activeEvent.status,
                        !activeEvent.vtools_reported
                      )
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      activeEvent.vtools_reported
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {activeEvent.vtools_reported ? 'vTools Reported ✓' : 'Mark vTools Reported'}
                  </button>
                )}
              </div>
            </div>

            {/* Event Sessions Timeline */}
            <div className="cs-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#2c3e50]">
                  Session Schedule ({eventSessions.length})
                </h4>
                {canEdit && (
                  <button
                    onClick={() => setShowNewSession((v) => !v)}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 text-[#e67e22] hover:bg-amber-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Session
                  </button>
                )}
              </div>

              {showNewSession && canEdit && (
                <form
                  onSubmit={handleAddSession}
                  className="p-4 rounded-xl bg-[#f8f9fb] border border-slate-200 grid sm:grid-cols-2 gap-2.5"
                >
                  <input
                    required
                    value={sessTitle}
                    onChange={(e) => setSessTitle(e.target.value)}
                    placeholder="Session Title"
                    className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="datetime-local"
                    value={sessDate}
                    onChange={(e) => setSessDate(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={sessMode}
                    onChange={(e) => setSessMode(e.target.value as MeetingMode)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="google_meet">Online (Google Meet)</option>
                    <option value="in_person">In-Person Lab/Room</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                  <input
                    value={sessSpeaker}
                    onChange={(e) => setSessSpeaker(e.target.value)}
                    placeholder="Instructor / Speaker"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={sessLoc}
                    onChange={(e) => setSessLoc(e.target.value)}
                    placeholder="Google Meet URL or Room Number"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewSession(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-cs-primary px-4 py-1.5 rounded-lg text-xs cursor-pointer">
                      Save Session
                    </button>
                  </div>
                </form>
              )}

              {eventSessions.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No individual sessions scheduled yet for this event.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {eventSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-3.5 rounded-xl bg-[#f8f9fb] border border-slate-100 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleSessionDone(sess.id)}
                          className="mt-0.5 text-[#e67e22] cursor-pointer"
                          title="Toggle session completed"
                        >
                          {sess.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300" />
                          )}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              Session #{sess.session_number}
                            </span>
                            <span className="text-[11px] font-semibold text-[#e67e22]">
                              {formatDateTime(sess.scheduled_at)}
                            </span>
                          </div>
                          <p
                            className={`text-sm font-bold mt-1 ${
                              sess.completed ? 'line-through text-slate-400' : 'text-[#2c3e50]'
                            }`}
                          >
                            {sess.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Speaker: <strong>{sess.speaker_name}</strong> ·{' '}
                            {sess.location_or_link.startsWith('http') ? (
                              <a
                                href={sess.location_or_link}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#0066cc] hover:underline inline-flex items-center gap-1"
                              >
                                <Video className="w-3 h-3" /> Meet Link
                              </a>
                            ) : (
                              sess.location_or_link
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
