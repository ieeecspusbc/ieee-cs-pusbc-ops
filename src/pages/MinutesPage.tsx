import React, { useState } from 'react';
import {
  Copy,
  FileDown,
  MapPin,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { buildMeetingWhatsAppText, formatDateTime } from '../lib/whatsappFormat';
import type { Meeting, PadReport } from '../types';

interface MinutesPageProps {
  onSendToPad: (draft: Omit<PadReport, 'id' | 'created_at' | 'updated_at'>) => void;
}

export const MinutesPage: React.FC<MinutesPageProps> = ({ onSendToPad }) => {
  const { isAdmin, meetings, addMeeting, updateMeeting, deleteMeeting, nextRefNo, notify } =
    useOps();

  const [selectedId, setSelectedId] = useState<string>(meetings[0]?.id || '');
  const [search, setSearch] = useState('');
  const [newDecision, setNewDecision] = useState('');

  const filtered = meetings.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.minutes_body.toLowerCase().includes(search.toLowerCase())
  );
  const active = meetings.find((m) => m.id === selectedId) || filtered[0] || meetings[0];

  const handleNewMeeting = () => {
    const created = addMeeting({
      title: 'New Chapter Meeting',
      meeting_date: new Date().toISOString(),
      mode: 'google_meet',
      meet_link: 'https://meet.google.com/',
      location: 'Academic Building #4, Premier University',
      attendees: ['Sayeed Ibne Saif (Chair)', 'Mahfuz Hossen Sami (Treasurer)'],
      agenda: ['Agenda Item 1'],
      minutes_body: '',
      decisions: [],
      ref_no: nextRefNo('MoM'),
    });
    setSelectedId(created.id);
  };

  const handleExportOnOfficialPad = (m: Meeting) => {
    const lines: string[] = [
      `Meeting Date & Time: ${formatDateTime(m.meeting_date)}`,
      `Mode / Venue: ${m.mode === 'google_meet' ? `Google Meet (${m.meet_link || 'Online'})` : m.location}`,
      m.attendees.length ? `Attendees: ${m.attendees.join(', ')}` : '',
      '',
      m.agenda.length ? `AGENDA\n${m.agenda.map((a, i) => `${i + 1}. ${a}`).join('\n')}` : '',
      '',
      `DISCUSSION & MINUTES\n${m.minutes_body || 'No minutes recorded.'}`,
      '',
      m.decisions.length
        ? `KEY DECISIONS & ACTION ITEMS\n${m.decisions.map((d, i) => `${i + 1}. ${d}`).join('\n')}`
        : '',
    ].filter((block, idx, arr) => !(block === '' && arr[idx - 1] === ''));

    onSendToPad({
      doc_type: 'meeting_minutes',
      ref_no: m.ref_no || nextRefNo('MoM'),
      doc_date: m.meeting_date.slice(0, 10),
      title: `MINUTES OF MEETING — ${m.title}`,
      recipient_block: '',
      subject_line: m.title,
      body: lines.join('\n').trim(),
      meta: {},
      signatory_name: 'Sayeed Ibne Saif',
      signatory_title: 'Chairperson, IEEE CS PUSBC',
    });
  };

  const handleAddDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !newDecision.trim()) return;
    updateMeeting(active.id, { decisions: [...active.decisions, newDecision.trim()] });
    setNewDecision('');
    notify('Decision added');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Meeting Minutes &amp; Notes
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Minutes Notebook</h1>
        </div>
        {isAdmin && (
          <button
            onClick={handleNewMeeting}
            className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Meeting Minute
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search past minutes..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>

          <div className="space-y-2">
            {filtered.map((m) => {
              const selected = active?.id === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left min-card p-3.5 transition cursor-pointer ${
                    selected ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : 'hover:border-slate-300'
                  }`}
                >
                  <p className="text-[10px] font-bold text-[#e67e22]">
                    {formatDateTime(m.meeting_date)}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#1c2430] mt-1 line-clamp-2">
                    {m.title}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {m.attendees.length} attendees · {m.decisions.length} decisions
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Clean Distraction-Free Editor */}
        {active ? (
          <div className="lg:col-span-8 min-card p-5 sm:p-6 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span className="text-[11px] font-mono font-semibold text-slate-500 bg-[#fafaf8] px-2.5 py-1 rounded-lg border border-slate-200">
                {active.ref_no || 'Draft MoM'}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard
                      .writeText(buildMeetingWhatsAppText(active))
                      .then(() => notify('Meeting summary copied for WhatsApp!'));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> WhatsApp
                </button>
                <button
                  onClick={() => handleExportOnOfficialPad(active)}
                  className="btn-cs px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" /> Official Pad PDF
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      deleteMeeting(active.id);
                      setSelectedId('');
                    }}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                    title="Delete minute"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Editable Title & Meta */}
            <div className="space-y-3">
              <input
                disabled={!isAdmin}
                value={active.title}
                onChange={(e) => updateMeeting(active.id, { title: e.target.value })}
                className="w-full text-lg sm:text-xl font-extrabold text-[#1c2430] bg-transparent focus:outline-none border-b border-transparent focus:border-[#f39c12] pb-1"
              />

              <div className="grid sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Date &amp; Time
                  </label>
                  <input
                    disabled={!isAdmin}
                    type="datetime-local"
                    value={active.meeting_date.slice(0, 16)}
                    onChange={(e) =>
                      updateMeeting(active.id, {
                        meeting_date: new Date(e.target.value).toISOString(),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs bg-[#fafaf8]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Mode
                  </label>
                  <select
                    disabled={!isAdmin}
                    value={active.mode}
                    onChange={(e) =>
                      updateMeeting(active.id, { mode: e.target.value as Meeting['mode'] })
                    }
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs bg-[#fafaf8]"
                  >
                    <option value="google_meet">Google Meet</option>
                    <option value="in_person">In-Person Campus</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    {active.mode === 'in_person' ? 'Room / Venue' : 'Meet Link'}
                  </label>
                  <div className="flex items-center gap-1.5">
                    {active.mode === 'in_person' ? (
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <Video className="w-3.5 h-3.5 text-[#e67e22] shrink-0" />
                    )}
                    <input
                      disabled={!isAdmin}
                      value={active.mode === 'in_person' ? active.location : active.meet_link}
                      onChange={(e) =>
                        updateMeeting(
                          active.id,
                          active.mode === 'in_person'
                            ? { location: e.target.value }
                            : { meet_link: e.target.value }
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs bg-[#fafaf8]"
                    />
                  </div>
                </div>
              </div>

              {/* Attendees */}
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Attendees (comma separated)
                </label>
                <input
                  disabled={!isAdmin}
                  value={active.attendees.join(', ')}
                  onChange={(e) =>
                    updateMeeting(active.id, {
                      attendees: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
                />
              </div>

              {/* Agenda */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Agenda (one item per line)
                </label>
                <textarea
                  disabled={!isAdmin}
                  rows={3}
                  value={active.agenda.join('\n')}
                  onChange={(e) =>
                    updateMeeting(active.id, {
                      agenda: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
              </div>

              {/* Main Notes / Minutes */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">
                    Meeting Minutes &amp; Discussion Notes
                  </label>
                  {isAdmin && (
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <Save className="w-3 h-3" /> Auto-saved
                    </span>
                  )}
                </div>
                <textarea
                  disabled={!isAdmin}
                  rows={8}
                  value={active.minutes_body}
                  onChange={(e) => updateMeeting(active.id, { minutes_body: e.target.value })}
                  placeholder="Write discussion notes, updates from each member, timelines..."
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                />
              </div>

              {/* Key Decisions */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-[10px] font-bold uppercase text-slate-400">
                  Key Decisions &amp; Action Points ({active.decisions.length})
                </label>
                <ul className="space-y-1.5">
                  {active.decisions.map((d, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50/60 border border-amber-200/60 text-xs font-medium text-[#1c2430]"
                    >
                      <span>
                        <strong className="text-[#e67e22] mr-1.5">{idx + 1}.</strong>
                        {d}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={() =>
                            updateMeeting(active.id, {
                              decisions: active.decisions.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>

                {isAdmin && (
                  <form onSubmit={handleAddDecision} className="flex gap-2">
                    <input
                      value={newDecision}
                      onChange={(e) => setNewDecision(e.target.value)}
                      placeholder="Add a clear decision or action item..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-[#1c2430] text-white text-xs font-semibold cursor-pointer"
                    >
                      Add Decision
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 min-card p-10 text-center text-sm text-slate-400">
            Create your first meeting minute to get started.
          </div>
        )}
      </div>
    </div>
  );
};
