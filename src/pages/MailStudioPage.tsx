import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Copy,
  FileDown,
  Mail,
  Send,
  Sparkles,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import {
  analyzePreviousMail,
  extractVariables,
  fillTemplate,
  type MailAnalysisResult,
} from '../lib/mailAnalyzer';
import type { MailCategory, MailEntry, PadReport } from '../types';

const CATEGORIES: { id: MailCategory; label: string }[] = [
  { id: 'permission', label: 'Venue / Permission' },
  { id: 'invitation', label: 'Speaker / Guest Invite' },
  { id: 'ieee_official', label: 'IEEE / BPC Official' },
  { id: 'sponsorship', label: 'Sponsorship / Partner' },
  { id: 'student_notice', label: 'Student Notice' },
  { id: 'thank_you', label: 'Thank You / Appreciation' },
];

interface MailStudioPageProps {
  onSendToPad: (draft: Omit<PadReport, 'id' | 'created_at' | 'updated_at'>) => void;
}

export const MailStudioPage: React.FC<MailStudioPageProps> = ({ onSendToPad }) => {
  const { isAdmin, mails, addMailEntry, deleteMailEntry, nextRefNo, notify } = useOps();

  const [modeTab, setModeTab] = useState<'templates' | 'analyzer'>('templates');
  const [selectedId, setSelectedId] = useState<string>(mails[0]?.id || '');
  const [varValues, setVarValues] = useState<Record<string, string>>({});

  // Analyzer state
  const [rawTitle, setRawTitle] = useState('');
  const [rawCategory, setRawCategory] = useState<MailCategory>('permission');
  const [rawRecipient, setRawRecipient] = useState('');
  const [rawSubject, setRawSubject] = useState('');
  const [rawBody, setRawBody] = useState('');
  const [analysis, setAnalysis] = useState<MailAnalysisResult | null>(null);

  const templates = mails.filter((m) => m.kind === 'template');
  const archivedMails = mails.filter((m) => m.kind === 'previous_mail');
  const selected = mails.find((m) => m.id === selectedId) || templates[0] || mails[0];

  const activeVars = useMemo(() => {
    if (!selected) return [];
    return selected.variables.length > 0
      ? selected.variables
      : extractVariables(`${selected.subject}\n${selected.body}`);
  }, [selected]);

  const renderedSubject = selected ? fillTemplate(selected.subject, varValues) : '';
  const renderedBody = selected ? fillTemplate(selected.body, varValues) : '';

  const runAnalysis = () => {
    if (!rawBody.trim()) {
      notify('Paste a previous email body to analyze');
      return;
    }
    const res = analyzePreviousMail(rawSubject, rawBody);
    setAnalysis(res);
    notify('Email analyzed — reusable template generated!');
  };

  const handleLoadIntoAnalyzer = (mail: MailEntry) => {
    setRawTitle(mail.title.replace(/^Sent:\s*/i, ''));
    setRawCategory(mail.category);
    setRawRecipient(mail.recipient_hint);
    setRawSubject(mail.subject);
    setRawBody(mail.body);
    setAnalysis(analyzePreviousMail(mail.subject, mail.body));
    setModeTab('analyzer');
  };

  const handleSaveAsTemplate = () => {
    if (!analysis) return;
    const saved = addMailEntry({
      kind: 'template',
      category: rawCategory,
      title: rawTitle.trim() || analysis.templateSubject.slice(0, 60) || 'Reusable Email Template',
      recipient_hint: rawRecipient.trim() || 'University / IEEE Official',
      subject: analysis.templateSubject || rawSubject,
      body: analysis.templateBody,
      variables: analysis.detectedVariables,
      analysis_notes: analysis.summaryNote,
    });
    setSelectedId(saved.id);
    setModeTab('templates');
  };

  const handleSaveOriginalArchive = () => {
    if (!rawBody.trim()) return;
    const res = analysis || analyzePreviousMail(rawSubject, rawBody);
    const saved = addMailEntry({
      kind: 'previous_mail',
      category: rawCategory,
      title: rawTitle.trim() || `Sent: ${rawSubject.slice(0, 50) || 'Previous Mail'}`,
      recipient_hint: rawRecipient.trim(),
      subject: rawSubject.trim(),
      body: rawBody.trim(),
      variables: [],
      analysis_notes: res.summaryNote,
    });
    setSelectedId(saved.id);
    setModeTab('templates');
  };

  const handleExportToOfficialPad = () => {
    if (!selected) return;
    onSendToPad({
      doc_type: 'official_letter',
      ref_no: nextRefNo('LTR'),
      doc_date: new Date().toISOString().slice(0, 10),
      title: '',
      recipient_block: `To,\n${varValues.recipient_name || selected.recipient_hint || 'The Concerned Authority'}\nPremier University, Chattogram`,
      subject_line: renderedSubject,
      body: renderedBody,
      meta: {},
      signatory_name: 'Sayeed Ibne Saif',
      signatory_title: 'Chairperson, IEEE CS PUSBC',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Professional Email Intelligence
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Mail Analyzer &amp; Templates</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Paste previous professional emails to analyze structure, extract reusable variables, and generate new emails or Official Pad letters.
          </p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl self-start">
          <button
            onClick={() => setModeTab('templates')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              modeTab === 'templates' ? 'cs-gradient text-white' : 'text-slate-600'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Templates &amp; Vault ({mails.length})
          </button>
          {isAdmin && (
            <button
              onClick={() => setModeTab('analyzer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'analyzer' ? 'cs-gradient text-white' : 'text-slate-600'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" /> Analyze Previous Mail
            </button>
          )}
        </div>
      </div>

      {modeTab === 'analyzer' && isAdmin ? (
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Paste Previous Mail */}
          <div className="lg:col-span-6 min-card p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-[#1c2430] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#e67e22]" /> Paste Previous Professional Email
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                value={rawTitle}
                onChange={(e) => setRawTitle(e.target.value)}
                placeholder="Label (e.g., VC Permission Letter)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
              />
              <select
                value={rawCategory}
                onChange={(e) => setRawCategory(e.target.value as MailCategory)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white font-semibold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              value={rawRecipient}
              onChange={(e) => setRawRecipient(e.target.value)}
              placeholder="Typical Recipient (e.g., Registrar / Sponsor / Speaker)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
            <input
              value={rawSubject}
              onChange={(e) => setRawSubject(e.target.value)}
              placeholder="Original Email Subject Line"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-[#fafaf8]"
            />
            <textarea
              rows={10}
              value={rawBody}
              onChange={(e) => setRawBody(e.target.value)}
              placeholder="Paste the full text of your previous sent email here..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm leading-relaxed bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={runAnalysis}
                className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" /> Analyze &amp; Extract Template
              </button>
              <button
                onClick={handleSaveOriginalArchive}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" /> Save Raw Mail Only
              </button>
            </div>
          </div>

          {/* Live Analysis & Generated Template */}
          <div className="lg:col-span-6 min-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#1c2430]">Analysis &amp; Auto-Template Output</h2>
            {!analysis ? (
              <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                <Wand2 className="w-8 h-8 mx-auto text-slate-300" />
                <p>
                  Paste any previous email on the left and click <strong>Analyze</strong>.
                </p>
                <p>
                  Dates, times, recipients, venues, links, and BDT amounts are automatically turned
                  into reusable <code>{'{{variables}}'}</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-xl bg-[#fafaf8] border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Tone</p>
                    <p className="text-xs font-bold text-[#1c2430] mt-0.5">{analysis.toneLabel}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#fafaf8] border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Length</p>
                    <p className="text-xs font-bold text-[#1c2430] mt-0.5">
                      {analysis.wordCount} words (~{analysis.readingSeconds}s)
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-[10px] text-amber-800 uppercase font-bold">Variables</p>
                    <p className="text-xs font-bold text-amber-900 mt-0.5">
                      {analysis.detectedVariables.length} extracted
                    </p>
                  </div>
                </div>

                {/* Structural Checks */}
                <div className="grid sm:grid-cols-2 gap-1.5">
                  {analysis.checks.map((c) => (
                    <div
                      key={c.label}
                      className="flex items-center gap-1.5 text-xs text-slate-700"
                    >
                      {c.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      )}
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>

                {/* Editable Generated Template */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-400">
                    Generated Reusable Subject
                  </label>
                  <input
                    value={analysis.templateSubject}
                    onChange={(e) =>
                      setAnalysis({
                        ...analysis,
                        templateSubject: e.target.value,
                        detectedVariables: extractVariables(
                          `${e.target.value}\n${analysis.templateBody}`
                        ),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-[#fafaf8]"
                  />
                  <label className="block text-[10px] font-bold uppercase text-slate-400">
                    Generated Reusable Body (edit {'{{placeholders}}'} freely)
                  </label>
                  <textarea
                    rows={8}
                    value={analysis.templateBody}
                    onChange={(e) =>
                      setAnalysis({
                        ...analysis,
                        templateBody: e.target.value,
                        detectedVariables: extractVariables(
                          `${analysis.templateSubject}\n${e.target.value}`
                        ),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs font-mono bg-[#fafaf8]"
                  />
                </div>

                <button
                  onClick={handleSaveAsTemplate}
                  className="w-full btn-cs py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Save to Reusable Templates Vault
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Templates & Archive View */
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Left Vault List */}
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Reusable Templates ({templates.length})
              </p>
              {templates.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedId(m.id);
                    setVarValues({});
                  }}
                  className={`w-full text-left min-card p-3.5 transition cursor-pointer ${
                    selected?.id === m.id ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : ''
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase text-[#e67e22]">
                    {m.category.replace('_', ' ')}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#1c2430] mt-0.5">{m.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{m.recipient_hint}</p>
                </button>
              ))}
            </div>

            {archivedMails.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  Saved Previous Mails ({archivedMails.length})
                </p>
                {archivedMails.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedId(m.id);
                      setVarValues({});
                    }}
                    className={`w-full text-left min-card p-3.5 transition cursor-pointer ${
                      selected?.id === m.id ? 'ring-2 ring-[#f39c12] bg-amber-50/30' : ''
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase text-slate-500">
                      Archived · {m.category.replace('_', ' ')}
                    </span>
                    <p className="text-xs font-bold text-[#1c2430] mt-0.5">{m.title}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Live Generator */}
          {selected && (
            <div className="lg:col-span-8 min-card p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#e67e22]">
                    {selected.kind === 'template' ? 'Reusable Template' : 'Saved Previous Mail'}
                  </span>
                  <h2 className="text-lg font-extrabold text-[#1c2430]">{selected.title}</h2>
                  {selected.analysis_notes && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{selected.analysis_notes}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {isAdmin && (
                    <button
                      onClick={() => handleLoadIntoAnalyzer(selected)}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" /> Analyze / Edit
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => deleteMailEntry(selected.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Fillable Variables */}
              {activeVars.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#fafaf8] border border-slate-200/70 space-y-2.5">
                  <p className="text-[11px] font-bold text-[#1c2430]">
                    Quick-Fill Fields ({activeVars.length})
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {activeVars.map((v) => (
                      <div key={v}>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-0.5">
                          {v.replace(/_/g, ' ')}
                        </label>
                        <input
                          value={varValues[v] || ''}
                          onChange={(e) =>
                            setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                          }
                          placeholder={`Enter ${v.replace(/_/g, ' ')}...`}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Preview Output */}
              <div className="space-y-2">
                <div className="px-3.5 py-2.5 rounded-xl bg-[#fafaf8] border border-slate-200/70 text-xs">
                  <span className="font-bold text-slate-400 mr-2">Subject:</span>
                  <strong className="text-[#1c2430]">{renderedSubject}</strong>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {renderedBody}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard
                      .writeText(`Subject: ${renderedSubject}\n\n${renderedBody}`)
                      .then(() => notify('Full email copied to clipboard!'));
                  }}
                  className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Ready Email
                </button>
                <a
                  href={`mailto:?subject=${encodeURIComponent(renderedSubject)}&body=${encodeURIComponent(renderedBody)}`}
                  className="px-4 py-2.5 rounded-xl bg-[#1c2430] hover:bg-[#2c3e50] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Open in Mail App
                </a>
                <button
                  onClick={handleExportToOfficialPad}
                  className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" /> Official Pad Letter PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
