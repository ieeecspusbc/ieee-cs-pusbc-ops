import React, { useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileDown,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { formatBdt } from '../lib/whatsappFormat';
import type { ChapterEvent, EventCategory, PadReport } from '../types';

type DraftPad = Omit<PadReport, 'id' | 'created_at' | 'updated_at'>;

interface EventsPageProps {
  onSendToPad: (draft: DraftPad) => void;
}

const CATEGORY_LABELS: Record<EventCategory, string> = {
  bootcamp: 'Bootcamp',
  workshop: 'Workshop',
  seminar: 'Seminar / Webinar',
  competition: 'Competition',
  bpc_grant: 'BPC / Grant Project',
  other: 'Other',
};

export const EventsPage: React.FC<EventsPageProps> = ({ onSendToPad }) => {
  const {
    isAdmin,
    session,
    events,
    transactions,
    addEvent,
    updateEvent,
    deleteEvent,
    saveReport,
    notify,
  } = useOps();

  const [selectedId, setSelectedId] = useState<string>(events[0]?.id || '');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Event Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('workshop');
  const [status, setStatus] = useState<ChapterEvent['status']>('upcoming');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [venue, setVenue] = useState('Academic Building #4, Premier University');
  const [speakers, setSpeakers] = useState('');
  const [ieeeCount, setIeeeCount] = useState('');
  const [nonIeeeCount, setNonIeeeCount] = useState('');
  const [micrositeUrl, setMicrositeUrl] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [description, setDescription] = useState('');
  const [highlights, setHighlights] = useState('');

  const active = events.find((e) => e.id === selectedId) || events[0];

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('workshop');
    setStatus('upcoming');
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate('');
    setEventTime('');
    setVenue('Academic Building #4, Premier University');
    setSpeakers('');
    setIeeeCount('');
    setNonIeeeCount('');
    setMicrositeUrl('');
    setFormUrl('');
    setDescription('');
    setHighlights('');
  };

  const openEdit = (ev: ChapterEvent) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setCategory(ev.category);
    setStatus(ev.status);
    setStartDate(ev.start_date);
    setEndDate(ev.end_date || '');
    setEventTime(ev.event_time);
    setVenue(ev.venue);
    setSpeakers(ev.speakers);
    setIeeeCount(ev.ieee_attendees);
    setNonIeeeCount(ev.non_ieee_attendees);
    setMicrositeUrl(ev.microsite_url);
    setFormUrl(ev.form_url);
    setDescription(ev.description);
    setHighlights(ev.highlights);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      category,
      status,
      start_date: startDate,
      end_date: endDate || null,
      event_time: eventTime.trim(),
      venue: venue.trim(),
      speakers: speakers.trim(),
      ieee_attendees: ieeeCount.trim(),
      non_ieee_attendees: nonIeeeCount.trim(),
      microsite_url: micrositeUrl.trim(),
      form_url: formUrl.trim(),
      description: description.trim(),
      highlights: highlights.trim(),
    };
    if (editingId) {
      updateEvent(editingId, payload);
      setSelectedId(editingId);
    } else {
      const created = addEvent(payload);
      setSelectedId(created.id);
    }
    resetForm();
    setShowForm(false);
  };

  const getEventTransactions = (evTitle: string) =>
    transactions.filter((t) => t.event_tag.toLowerCase() === evTitle.toLowerCase());

  const handleSaveEventReportOnPad = (ev: ChapterEvent) => {
    const schedule = ev.end_date && ev.end_date !== ev.start_date
      ? `${ev.start_date} to ${ev.end_date}${ev.event_time ? ` (${ev.event_time})` : ''}`
      : `${ev.start_date}${ev.event_time ? ` · ${ev.event_time}` : ''}`;

    const bodyParts = [
      ev.description ? `1. Overview\n${ev.description}` : '',
      ev.speakers ? `2. Speakers / Resource Persons\n${ev.speakers}` : '',
      ev.highlights ? `3. Key Highlights & Outcomes\n${ev.highlights}` : '',
      ev.microsite_url ? `Event Link: ${ev.microsite_url}` : '',
    ].filter(Boolean);

    const draft: DraftPad = {
      doc_type: 'event_report',
      ref_no: '',
      doc_date: new Date().toISOString().slice(0, 10),
      title: `${ev.title} — Event Report`,
      recipient_block:
        'To,\nThe Counsellor & Advisor\nIEEE Computer Society Premier University Student Branch Chapter',
      subject_line: `Official Event Report for ${ev.title}`,
      body: bodyParts.join('\n\n'),
      meta: {
        event_date: schedule,
        venue: ev.venue,
        ieee_attendees: ev.ieee_attendees,
        non_ieee_attendees: ev.non_ieee_attendees,
        event_tag: ev.title,
      },
      signatory_name: 'Sayeed Ibne Saif',
      signatory_title: 'Chairperson, IEEE CS PUSBC',
    };
    saveReport(draft);
    onSendToPad(draft);
  };

  const handleSaveEventTxReport = (ev: ChapterEvent) => {
    const rows = getEventTransactions(ev.title);
    const totalIn = rows.filter((t) => t.tx_type === 'income').reduce((s, t) => s + t.amount_bdt, 0);
    const totalOut = rows
      .filter((t) => t.tx_type === 'expense')
      .reduce((s, t) => s + t.amount_bdt, 0);

    const draft: DraftPad = {
      doc_type: 'financial_report',
      ref_no: '',
      doc_date: new Date().toISOString().slice(0, 10),
      title: `TRANSACTION REPORT — ${ev.title.toUpperCase()}`,
      recipient_block:
        'To,\nThe Counsellor & Executive Committee\nIEEE Computer Society Premier University Student Branch Chapter',
      subject_line: `Itemized Income & Costing Statement for ${ev.title}`,
      body: `This statement presents all recorded income and expenses associated with "${ev.title}". Total income recorded is ${formatBdt(
        totalIn
      )}, total expenses are ${formatBdt(totalOut)}, resulting in a net balance of ${formatBdt(
        totalIn - totalOut
      )}.`,
      meta: {
        event_tag: ev.title,
        table_rows: rows.map((t) => ({
          date: t.tx_date,
          description: `${t.title}${t.notes ? ` (${t.notes})` : ''}`,
          type: t.tx_type,
          amount: t.amount_bdt,
          total_cost: t.total_cost_bdt != null ? t.total_cost_bdt : t.amount_bdt,
          qty_rate:
            t.quantity && t.unit_rate
              ? `${t.quantity} × ৳${t.unit_rate}`
              : t.quantity
                ? `${t.quantity} pcs`
                : '—',
          holder: t.holder || '',
        })),
      },
      signatory_name:
        session?.accountType === 'treasurer' ? 'Mahfuz Hossen Sami' : 'Sayeed Ibne Saif',
      signatory_title:
        session?.accountType === 'treasurer'
          ? 'Treasurer, IEEE CS PUSBC'
          : 'Chairperson, IEEE CS PUSBC',
    };
    saveReport(draft);
    notify(`Saved Transaction Report for "${ev.title}"`);
    onSendToPad(draft);
  };

  const activeTxs = active ? getEventTransactions(active.title) : [];
  const activeIn = activeTxs
    .filter((t) => t.tx_type === 'income')
    .reduce((s, t) => s + t.amount_bdt, 0);
  const activeOut = activeTxs
    .filter((t) => t.tx_type === 'expense')
    .reduce((s, t) => s + t.amount_bdt, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Chapter Programs &amp; Initiatives
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Events &amp; Event Information</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create and maintain full event records — linked directly with Treasurer transactions and Official Pad reports.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
            className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Create Event
          </button>
        )}
      </div>

      {/* Create / Edit Event Form */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="min-card p-5 space-y-4 border-t-4 border-t-[#f39c12]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1c2430]">
              {editingId ? 'Edit Event Information' : 'Create New Event'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event Name (e.g., AI/ML Bootcamp 2026)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-[#fafaf8]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ChapterEvent['status'])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <input
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              placeholder="Time (e.g., 3:00 PM – 5:30 PM)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
            <input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue / Google Meet Link"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <input
              value={speakers}
              onChange={(e) => setSpeakers(e.target.value)}
              placeholder="Speakers / Instructors / Guests"
              className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <input
              value={ieeeCount}
              onChange={(e) => setIeeeCount(e.target.value)}
              placeholder="IEEE Members Count"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
            <input
              value={nonIeeeCount}
              onChange={(e) => setNonIeeeCount(e.target.value)}
              placeholder="Non-IEEE Students Count"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
            <input
              value={micrositeUrl}
              onChange={(e) => setMicrositeUrl(e.target.value)}
              placeholder="Website / Microsite URL"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <input
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder="Registration Form URL (Optional)"
              className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Event Overview / Objectives..."
              className="sm:col-span-3 rounded-xl border border-slate-200 p-3 text-xs sm:text-sm bg-[#fafaf8]"
            />

            <textarea
              rows={3}
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              placeholder="Key Highlights, Outcomes, Notes (bullet points)..."
              className="sm:col-span-3 rounded-xl border border-slate-200 p-3 text-xs sm:text-sm bg-[#fafaf8]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="btn-cs px-5 py-2 rounded-xl text-xs cursor-pointer">
              {editingId ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      )}

      {/* Split List + Detail */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Event List */}
        <div className="lg:col-span-4 space-y-2.5">
          {events.map((ev) => {
            const selected = active?.id === ev.id;
            const txCount = getEventTransactions(ev.title).length;
            return (
              <button
                key={ev.id}
                onClick={() => setSelectedId(ev.id)}
                className={`w-full text-left min-card p-4 transition cursor-pointer ${
                  selected ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : 'hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase">
                    {CATEGORY_LABELS[ev.category]}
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
                    {ev.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#1c2430] mt-2">{ev.title}</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  {ev.start_date} · {txCount} ledger entr{txCount === 1 ? 'y' : 'ies'}
                </p>
              </button>
            );
          })}
          {events.length === 0 && (
            <div className="min-card p-6 text-center text-xs text-slate-400">
              No events created yet.
            </div>
          )}
        </div>

        {/* Selected Event Full Record */}
        {active && (
          <div className="lg:col-span-8 min-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {active.poster_url && (
                  <img
                    src={active.poster_url}
                    alt={active.title}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase">
                      {CATEGORY_LABELS[active.category]}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 uppercase">
                      {active.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#1c2430] mt-1">{active.title}</h2>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#e67e22]" />
                      {active.start_date}
                      {active.end_date ? ` → ${active.end_date}` : ''}
                      {active.event_time ? ` · ${active.event_time}` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {active.venue}
                    </span>
                  </p>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(active)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      deleteEvent(active.id);
                      setSelectedId('');
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                    title="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Info Grid */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#fafaf8] border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#e67e22]" /> Attendance
                </p>
                <p className="text-xs font-bold text-[#1c2430] mt-1">
                  IEEE: {active.ieee_attendees || '—'} · Non-IEEE: {active.non_ieee_attendees || '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#fafaf8] border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <Wallet className="w-3 h-3 text-emerald-600" /> Event Ledger
                </p>
                <p className="text-xs font-bold text-emerald-700 mt-1 tabular-nums">
                  +{formatBdt(activeIn)} / -{formatBdt(activeOut)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#fafaf8] border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400">Net Event Fund</p>
                <p className="text-xs font-extrabold text-[#1c2430] mt-1 tabular-nums">
                  {formatBdt(activeIn - activeOut)} ({activeTxs.length} tx)
                </p>
              </div>
            </div>

            {active.speakers && (
              <div className="text-xs text-slate-700">
                <strong className="text-[#1c2430]">Speakers / Guests:</strong> {active.speakers}
              </div>
            )}

            {active.description && (
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-400">Overview</p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {active.description}
                </p>
              </div>
            )}

            {active.highlights && (
              <div className="space-y-1 p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70">
                <p className="text-[10px] font-bold uppercase text-amber-800">
                  Key Highlights &amp; Outcomes
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {active.highlights}
                </p>
              </div>
            )}

            {/* Links */}
            {(active.microsite_url || active.form_url) && (
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                {active.microsite_url && (
                  <a
                    href={active.microsite_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <Globe className="w-3.5 h-3.5" /> Event Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {active.form_url && (
                  <a
                    href={active.form_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#e67e22] hover:underline inline-flex items-center gap-1"
                  >
                    Registration Form <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Direct Official Pad Save & Export Actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
              {isAdmin && (
                <button
                  onClick={() => handleSaveEventReportOnPad(active)}
                  className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" /> Save Event Report on Official Pad
                </button>
              )}
              <button
                onClick={() => handleSaveEventTxReport(active)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Event Transaction Report ({activeTxs.length})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
