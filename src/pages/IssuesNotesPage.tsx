import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Pin,
  Plus,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { ALL_ROLES, ROLE_META } from '../lib/permissions';
import { formatDateTime } from '../lib/whatsappFormat';
import type { ChapterNote, ChapterRole, IssueKind, IssueStatus, PriorityLevel } from '../types';

export const IssuesNotesPage: React.FC = () => {
  const {
    tasksIssues,
    chapterNotes,
    events,
    getMemberName,
    addTaskIssue,
    updateTaskStatus,
    addChapterNote,
  } = useOps();

  const [subTab, setSubTab] = useState<'issues' | 'notes'>('issues');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // New Issue/Task
  const [showNewIssue, setShowNewIssue] = useState(false);
  const [kind, setKind] = useState<IssueKind>('issue');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('normal');
  const [assignedRole, setAssignedRole] = useState<ChapterRole>('general_secretary');
  const [eventId, setEventId] = useState<string>('');

  // New Note
  const [showNewNote, setShowNewNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<ChapterNote['category']>('sop');
  const [noteContent, setNoteContent] = useState('');

  const filteredIssues = tasksIssues.filter((t) =>
    filterStatus === 'all' ? true : t.status === filterStatus
  );

  const handleAddIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTaskIssue({
      kind,
      title: title.trim(),
      description: description.trim(),
      priority,
      status: 'open',
      assigned_role: assignedRole,
      event_id: eventId || null,
    });
    setTitle('');
    setDescription('');
    setShowNewIssue(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addChapterNote({
      title: noteTitle.trim(),
      category: noteCategory,
      content_markdown: noteContent.trim(),
      is_pinned: false,
    });
    setNoteTitle('');
    setNoteContent('');
    setShowNewNote(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2c3e50]">Issues, Tasks & Chapter Notes</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Any volunteer or ExCom member can log blockers, updates, or save reusable chapter SOPs.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setSubTab('issues');
              setShowNewIssue(true);
            }}
            className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Log Issue / Task
          </button>
          <button
            onClick={() => {
              setSubTab('notes');
              setShowNewNote(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs font-semibold text-[#2c3e50] flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#e67e22]" /> Add Note
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl">
        <button
          onClick={() => setSubTab('issues')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer ${
            subTab === 'issues' ? 'cs-gradient text-white' : 'text-slate-600'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" /> Issues & Tasks ({tasksIssues.length})
        </button>
        <button
          onClick={() => setSubTab('notes')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer ${
            subTab === 'notes' ? 'cs-gradient text-white' : 'text-slate-600'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Chapter Notes & Handover ({chapterNotes.length})
        </button>
      </div>

      {subTab === 'issues' ? (
        <div className="space-y-4">
          {showNewIssue && (
            <form onSubmit={handleAddIssue} className="cs-card cs-card-accent p-5 space-y-3.5">
              <h3 className="text-sm font-bold text-[#2c3e50]">Submit Issue, Task or Member Update</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as IssueKind)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                >
                  <option value="issue">⚠️ Issue / Blocker</option>
                  <option value="task">✅ Action Task</option>
                  <option value="member_update">💬 Member Update / Idea</option>
                </select>
                <select
                  value={assignedRole}
                  onChange={(e) => setAssignedRole(e.target.value as ChapterRole)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      Assign to: {ROLE_META[r].label}
                    </option>
                  ))}
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                >
                  <option value="low">Low Priority</option>
                  <option value="normal">Normal Priority</option>
                  <option value="urgent">Urgent</option>
                  <option value="critical">Critical</option>
                </select>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Short summary (e.g., Need projector HDMI adapter in Lab 2)"
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="">General Chapter</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details, links, or what help is needed..."
                  className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewIssue(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Submit
                </button>
              </div>
            </form>
          )}

          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'open', 'in_progress', 'blocked', 'resolved'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                  filterStatus === st
                    ? 'bg-[#2c3e50] text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredIssues.map((item) => {
              const ev = events.find((e) => e.id === item.event_id);
              return (
                <div key={item.id} className="cs-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.kind === 'issue'
                            ? 'bg-red-100 text-red-700'
                            : item.kind === 'task'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.kind.replace('_', ' ')}
                      </span>
                      {item.assigned_role && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                          Team: {ROLE_META[item.assigned_role].short}
                        </span>
                      )}
                      {ev && (
                        <span className="text-[11px] font-medium text-[#e67e22]">{ev.title}</span>
                      )}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-[#2c3e50]">{item.title}</h4>
                    {item.description && (
                      <p className="text-xs sm:text-sm text-slate-600">{item.description}</p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Logged by {getMemberName(item.created_by)} · {formatDateTime(item.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label="Change issue status"
                      value={item.status}
                      onChange={(e) => updateTaskStatus(item.id, e.target.value as IssueStatus)}
                      className={`rounded-xl px-3 py-2 text-xs font-bold border cursor-pointer ${
                        item.status === 'resolved'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : item.status === 'blocked'
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : item.status === 'in_progress'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="blocked">Blocked</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    {item.status !== 'resolved' && (
                      <button
                        onClick={() => updateTaskStatus(item.id, 'resolved')}
                        title="Mark Resolved"
                        className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {filteredIssues.length === 0 && (
              <div className="cs-card p-8 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
                <AlertCircle className="w-6 h-6 text-slate-300" />
                No items matching this filter.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {showNewNote && (
            <form onSubmit={handleAddNote} className="cs-card cs-card-accent p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#2c3e50]">Save Chapter Note / SOP</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note Title (e.g., Sponsor Outreach Email Template)"
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value as ChapterNote['category'])}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                >
                  <option value="sop">SOP / Workflow</option>
                  <option value="brand_kit">Brand Kit</option>
                  <option value="template">Template</option>
                  <option value="handover">Annual Handover</option>
                  <option value="general">General Note</option>
                </select>
                <textarea
                  required
                  rows={5}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write guidelines, checklist, or handover documentation..."
                  className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewNote(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Save Note
                </button>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {chapterNotes.map((note) => (
              <div
                key={note.id}
                className={`cs-card p-5 space-y-3 ${note.is_pinned ? 'cs-card-accent' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-[#e67e22] text-[10px] font-bold uppercase tracking-wider">
                    {note.category.replace('_', ' ')} · {note.committee_year}
                  </span>
                  {note.is_pinned && <Pin className="w-3.5 h-3.5 text-[#f39c12]" />}
                </div>
                <h4 className="text-base font-bold text-[#2c3e50]">{note.title}</h4>
                <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                  {note.content_markdown}
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Updated by {getMemberName(note.updated_by)}</span>
                  {note.attachment_url && (
                    <a
                      href={note.attachment_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0066cc] font-semibold flex items-center gap-1 hover:underline"
                    >
                      Open Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
