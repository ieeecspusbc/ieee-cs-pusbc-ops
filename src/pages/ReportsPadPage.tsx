import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FilePlus,
  FileText,
  Printer,
  Save,
  Trash2,
  Wallet,
} from 'lucide-react';
import { OfficialPadSheet } from '../components/pad/OfficialPadSheet';
import { useOps } from '../context/OpsContext';
import { downloadOfficialPadPdf } from '../lib/pdfExport';
import { formatBdt } from '../lib/whatsappFormat';
import type { PadDocType, PadReport } from '../types';

type DraftPad = Omit<PadReport, 'id' | 'created_at' | 'updated_at'>;

interface ReportsPadPageProps {
  incomingDraft: DraftPad | null;
  onConsumeDraft: () => void;
}

const DOC_TYPE_LABELS: Record<PadDocType, string> = {
  event_report: 'Event / Session Report',
  official_letter: 'Official Letter / Application',
  notice: 'Chapter Notice / Circular',
  financial_report: 'Financial Statement',
  meeting_minutes: 'Meeting Minutes (MoM)',
};

export const ReportsPadPage: React.FC<ReportsPadPageProps> = ({
  incomingDraft,
  onConsumeDraft,
}) => {
  const { isAdmin, session, reports, transactions, saveReport, deleteReport, nextRefNo, notify } =
    useOps();

  const padRef = useRef<HTMLDivElement | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState(0.7);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const updateScale = () => {
      const avail = Math.max(240, el.clientWidth - 24);
      setPreviewScale(Math.min(1, avail / 794));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [editingId, setEditingId] = useState<string | undefined>(reports[0]?.id);
  const [selectedEventTag, setSelectedEventTag] = useState<string>('ALL');

  const [draft, setDraft] = useState<DraftPad>(() => {
    const first = reports[0];
    if (first) {
      return {
        doc_type: first.doc_type,
        ref_no: first.ref_no,
        doc_date: first.doc_date,
        title: first.title,
        recipient_block: first.recipient_block,
        subject_line: first.subject_line,
        body: first.body,
        meta: first.meta || {},
        signatory_name: first.signatory_name,
        signatory_title: first.signatory_title,
      };
    }
    return {
      doc_type: 'event_report',
      ref_no: nextRefNo('RPT'),
      doc_date: new Date().toISOString().slice(0, 10),
      title: 'Chapter Activity Update Report',
      recipient_block: '',
      subject_line: '',
      body: '',
      meta: {},
      signatory_name: 'Sayeed Ibne Saif',
      signatory_title: 'Chairperson, IEEE CS PUSBC',
    };
  });

  useEffect(() => {
    if (incomingDraft) {
      setDraft(incomingDraft);
      setEditingId(undefined);
      onConsumeDraft();
    }
  }, [incomingDraft, onConsumeDraft]);

  const eventTags = Array.from(new Set(transactions.map((t) => t.event_tag))).filter(Boolean);

  const canEditCurrent = isAdmin || draft.doc_type === 'financial_report';

  const handleLoadSaved = (rep: PadReport) => {
    setEditingId(rep.id);
    setDraft({
      doc_type: rep.doc_type,
      ref_no: rep.ref_no,
      doc_date: rep.doc_date,
      title: rep.title,
      recipient_block: rep.recipient_block,
      subject_line: rep.subject_line,
      body: rep.body,
      meta: rep.meta || {},
      signatory_name: rep.signatory_name,
      signatory_title: rep.signatory_title,
    });
  };

  const handleNewBlank = (type: PadDocType) => {
    setEditingId(undefined);
    const prefix =
      type === 'official_letter'
        ? 'LTR'
        : type === 'financial_report'
          ? 'FIN'
          : type === 'notice'
            ? 'NTC'
            : type === 'meeting_minutes'
              ? 'MoM'
              : 'RPT';
    setDraft({
      doc_type: type,
      ref_no: nextRefNo(prefix),
      doc_date: new Date().toISOString().slice(0, 10),
      title:
        type === 'official_letter'
          ? ''
          : type === 'financial_report'
            ? 'CHAPTER FINANCIAL STATEMENT'
            : type === 'notice'
              ? 'OFFICIAL CHAPTER NOTICE'
              : 'EVENT REPORT',
      recipient_block:
        type === 'official_letter'
          ? 'To,\nThe Registrar\nPremier University, Chattogram'
          : '',
      subject_line: '',
      body: '',
      meta: {},
      signatory_name:
        session?.accountType === 'treasurer' ? 'Mahfuz Hossen Sami' : 'Sayeed Ibne Saif',
      signatory_title:
        session?.accountType === 'treasurer'
          ? 'Treasurer, IEEE CS PUSBC'
          : 'Chairperson, IEEE CS PUSBC',
    });
  };

  const handlePullLedgerTable = (tag: string) => {
    setSelectedEventTag(tag);
    const rows = transactions
      .filter((t) => (tag === 'ALL' ? true : t.event_tag === tag))
      .map((t) => ({
        date: t.tx_date,
        description: `${t.title}${t.notes ? ` — ${t.notes}` : ''}`,
        type: t.tx_type,
        amount: t.amount_bdt,
      }));
    const totalIn = rows.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const totalOut = rows.filter((r) => r.type === 'expense').reduce((s, r) => s + r.amount, 0);

    setDraft((prev) => ({
      ...prev,
      doc_type: 'financial_report',
      title:
        tag === 'ALL'
          ? 'IEEE CS PUSBC — CONSOLIDATED FINANCIAL STATEMENT'
          : `FINANCIAL STATEMENT — ${tag.toUpperCase()}`,
      subject_line:
        tag === 'ALL'
          ? 'Summary of Chapter Income, Grants & Expenses'
          : `Income & Costing Breakdown for ${tag}`,
      body: `This financial statement summarizes all verified ledger entries recorded for ${
        tag === 'ALL' ? 'IEEE Computer Society Premier University Student Branch Chapter' : tag
      }. Total recorded inflows stand at ${formatBdt(totalIn)} against total expenses of ${formatBdt(
        totalOut
      )}, leaving a net balance of ${formatBdt(totalIn - totalOut)}.`,
      meta: {
        ...prev.meta,
        event_tag: tag,
        table_rows: rows,
      },
    }));
    notify(`Pulled ${rows.length} ledger transactions onto Official Pad`);
  };

  const handleSave = () => {
    const saved = saveReport(draft, editingId);
    setEditingId(saved.id);
  };

  const handleDownloadPdf = async () => {
    if (!padRef.current) return;
    setDownloading(true);
    try {
      const name = `${draft.ref_no || 'IEEE_CS_PUSBC'}_${draft.title || draft.doc_type}`;
      await downloadOfficialPadPdf(padRef.current, name);
      notify('Official Pad PDF downloaded!');
    } catch {
      notify('Direct PDF export failed — use Print / Vector PDF instead');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Download Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Official Letterhead Studio
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Reports &amp; Official Pad PDF</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Draft event reports, notices, letters, or financial statements directly on your official IEEE CS PUSBC A4 pad.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Generating PDF...' : 'Download Official Pad PDF'}
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2.5 rounded-xl bg-[#1c2430] hover:bg-[#2c3e50] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print / Vector PDF
          </button>
        </div>
      </div>

      {/* Saved Archive Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {isAdmin && (
          <button
            onClick={() => handleNewBlank('event_report')}
            className="px-3 py-2 rounded-xl border border-dashed border-[#f39c12] bg-amber-50/50 text-amber-900 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:bg-amber-100/60"
          >
            <FilePlus className="w-3.5 h-3.5" /> New Blank Pad
          </button>
        )}
        <button
          onClick={() => {
            handleNewBlank('financial_report');
            handlePullLedgerTable('ALL');
          }}
          className="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:bg-emerald-100"
        >
          <Wallet className="w-3.5 h-3.5" /> Auto Financial Pad
        </button>

        {reports.map((rep) => (
          <div
            key={rep.id}
            className={`flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-xl border text-xs shrink-0 transition ${
              editingId === rep.id
                ? 'bg-white border-[#f39c12] ring-1 ring-[#f39c12] font-bold text-[#1c2430]'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <button
              onClick={() => handleLoadSaved(rep)}
              className="flex items-center gap-1.5 cursor-pointer max-w-[200px] truncate"
            >
              <FileText className="w-3.5 h-3.5 text-[#e67e22] shrink-0" />
              <span className="truncate">{rep.title || rep.ref_no}</span>
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  deleteReport(rep.id);
                  if (editingId === rep.id) setEditingId(undefined);
                }}
                className="p-0.5 text-slate-300 hover:text-red-500 cursor-pointer"
                title="Delete saved report"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Main Split: Editor (Left) + Live A4 Official Pad Preview (Right) */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left Editor */}
        <div className="xl:col-span-5 min-w-0 min-card p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1c2430]">Document Details</h2>
            {canEditCurrent && (
              <button
                onClick={handleSave}
                className="px-3 py-1.5 rounded-xl bg-[#1c2430] hover:bg-[#2c3e50] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save to Archive
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Document Format
              </label>
              <select
                disabled={!canEditCurrent}
                value={draft.doc_type}
                onChange={(e) =>
                  setDraft({ ...draft, doc_type: e.target.value as PadDocType })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
              >
                {Object.entries(DOC_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Ref No.
              </label>
              <input
                disabled={!canEditCurrent}
                value={draft.ref_no}
                onChange={(e) => setDraft({ ...draft, ref_no: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono bg-[#fafaf8]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Date
              </label>
              <input
                disabled={!canEditCurrent}
                type="date"
                value={draft.doc_date}
                onChange={(e) => setDraft({ ...draft, doc_date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
              />
            </div>
          </div>

          {/* Financial Auto-Pull Controls */}
          {draft.doc_type === 'financial_report' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="text-[11px] font-bold text-emerald-900">
                Pull Live Transactions from Treasurer Ledger
              </p>
              <div className="flex gap-2">
                <select
                  value={selectedEventTag}
                  onChange={(e) => setSelectedEventTag(e.target.value)}
                  className="flex-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="ALL">All Chapter Transactions</option>
                  {eventTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handlePullLedgerTable(selectedEventTag)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Populate Table
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Document Heading / Title
            </label>
            <input
              disabled={!canEditCurrent}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="e.g., AI/ML Bootcamp 2026 — Summary Report"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Recipient Block (Optional)
              </label>
              <textarea
                disabled={!canEditCurrent}
                rows={2}
                value={draft.recipient_block}
                onChange={(e) => setDraft({ ...draft, recipient_block: e.target.value })}
                placeholder={'To,\nThe Registrar\nPremier University'}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs bg-[#fafaf8]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Subject Line (Optional)
              </label>
              <textarea
                disabled={!canEditCurrent}
                rows={2}
                value={draft.subject_line}
                onChange={(e) => setDraft({ ...draft, subject_line: e.target.value })}
                placeholder="Subject of letter or report..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs bg-[#fafaf8]"
              />
            </div>
          </div>

          {/* Event Report Meta Fields */}
          {draft.doc_type === 'event_report' && (
            <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#fafaf8] border border-slate-100">
              <input
                disabled={!canEditCurrent}
                value={draft.meta?.event_date || ''}
                onChange={(e) =>
                  setDraft({ ...draft, meta: { ...draft.meta, event_date: e.target.value } })
                }
                placeholder="Event Date(s)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                disabled={!canEditCurrent}
                value={draft.meta?.venue || ''}
                onChange={(e) =>
                  setDraft({ ...draft, meta: { ...draft.meta, venue: e.target.value } })
                }
                placeholder="Venue / Online"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                disabled={!canEditCurrent}
                value={draft.meta?.ieee_attendees || ''}
                onChange={(e) =>
                  setDraft({ ...draft, meta: { ...draft.meta, ieee_attendees: e.target.value } })
                }
                placeholder="IEEE Attendees"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                disabled={!canEditCurrent}
                value={draft.meta?.non_ieee_attendees || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    meta: { ...draft.meta, non_ieee_attendees: e.target.value },
                  })
                }
                placeholder="Non-IEEE Attendees"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Main Content Body
            </label>
            <textarea
              disabled={!canEditCurrent}
              rows={9}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Write your report, notice, minutes, or formal letter..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm leading-relaxed bg-[#fafaf8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Signatory Name
              </label>
              <input
                disabled={!canEditCurrent}
                value={draft.signatory_name}
                onChange={(e) => setDraft({ ...draft, signatory_name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-[#fafaf8]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Designation
              </label>
              <input
                disabled={!canEditCurrent}
                value={draft.signatory_title}
                onChange={(e) => setDraft({ ...draft, signatory_title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-[#fafaf8]"
              />
            </div>
          </div>
        </div>

        {/* Right Live A4 Official Pad Preview */}
        <div className="xl:col-span-7 min-w-0 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Live A4 Official Pad Preview (210 × 297 mm)
            </span>
            <span className="text-[11px] text-slate-400">
              {Math.round(previewScale * 100)}% fit
            </span>
          </div>
          <div
            ref={previewWrapRef}
            className="min-card p-3 bg-[#ecebe6] flex justify-center overflow-hidden"
          >
            <div
              style={{
                width: `${Math.round(794 * previewScale)}px`,
                height: `${Math.round(1123 * previewScale)}px`,
                position: 'relative',
                overflow: 'hidden',
              }}
              className="shadow-2xl rounded-xs bg-white shrink-0"
            >
              <div
                style={{
                  width: '794px',
                  height: '1123px',
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <OfficialPadSheet report={draft} padRef={padRef} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
