import React, { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileDown,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { uploadChapterAsset } from '../lib/cloudinary';
import { formatBdt } from '../lib/whatsappFormat';
import type { PadReport, Transaction } from '../types';

interface LedgerPageProps {
  onSendToPad: (draft: Omit<PadReport, 'id' | 'created_at' | 'updated_at'>) => void;
}

export const LedgerPage: React.FC<LedgerPageProps> = ({ onSendToPad }) => {
  const {
    session,
    events,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    saveReport,
    notify,
  } = useOps();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterEvent, setFilterEvent] = useState<string>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Transaction Form Fields
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [eventTag, setEventTag] = useState('AI/ML Bootcamp 2026');
  const [category, setCategory] = useState('Printing');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<Transaction['payment_method']>('bkash');
  const [trxId, setTrxId] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');

  const eventTags = useMemo(
    () =>
      Array.from(
        new Set([...events.map((e) => e.title), ...transactions.map((t) => t.event_tag)])
      ).filter(Boolean),
    [events, transactions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.tx_type !== filterType) return false;
      if (filterEvent !== 'ALL' && t.event_tag !== filterEvent) return false;
      if (q) {
        return (
          t.title.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.event_tag.toLowerCase().includes(q) ||
          t.trx_id.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, search, filterType, filterEvent]);

  const totalIncome = filtered
    .filter((t) => t.tx_type === 'income')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const totalExpense = filtered
    .filter((t) => t.tx_type === 'expense')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const netBalance = totalIncome - totalExpense;

  const resetForm = () => {
    setEditingTxId(null);
    setTxType('expense');
    setTxDate(new Date().toISOString().slice(0, 10));
    setTitle('');
    setEventTag(filterEvent !== 'ALL' ? filterEvent : 'AI/ML Bootcamp 2026');
    setCategory('Printing');
    setAmount('');
    setMethod('bkash');
    setTrxId('');
    setNotes('');
    setReceiptUrl('');
  };

  const openEdit = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setTxType(tx.tx_type);
    setTxDate(tx.tx_date);
    setTitle(tx.title);
    setEventTag(tx.event_tag);
    setCategory(tx.category);
    setAmount(String(tx.amount_bdt));
    setMethod(tx.payment_method);
    setTrxId(tx.trx_id);
    setNotes(tx.notes);
    setReceiptUrl(tx.receipt_url);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReceiptUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadChapterAsset(file, 'cs-pusbc-receipts');
      setReceiptUrl(res.previewUrl);
      notify('Receipt uploaded');
    } catch {
      notify('Receipt upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    const payload = {
      tx_type: txType,
      tx_date: txDate,
      title: title.trim(),
      event_tag: eventTag.trim() || 'General Chapter',
      category: category.trim() || 'Other',
      amount_bdt: Number(amount) || 0,
      payment_method: method,
      trx_id: trxId.trim(),
      notes: notes.trim(),
      receipt_url: receiptUrl.trim(),
    };
    if (editingTxId) {
      updateTransaction(editingTxId, payload);
    } else {
      addTransaction(payload);
    }
    resetForm();
    setShowForm(false);
  };

  const exportCsv = () => {
    const headers = [
      'Date',
      'Type',
      'Event',
      'Category',
      'Title',
      'Amount_BDT',
      'Method',
      'TrxID',
      'Notes',
      'Updated_By',
    ];
    const rows = filtered.map((t) => [
      t.tx_date,
      t.tx_type,
      `"${t.event_tag.replace(/"/g, '""')}"`,
      t.category,
      `"${t.title.replace(/"/g, '""')}"`,
      t.amount_bdt,
      t.payment_method,
      t.trx_id,
      `"${t.notes.replace(/"/g, '""')}"`,
      `"${t.updated_by.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IEEE_CS_PUSBC_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Ledger exported as CSV');
  };

  const buildTransactionReportDraft = (): Omit<PadReport, 'id' | 'created_at' | 'updated_at'> => {
    const scopeLabel = filterEvent === 'ALL' ? 'All Chapter Funds' : filterEvent;
    return {
      doc_type: 'financial_report',
      ref_no: '',
      doc_date: new Date().toISOString().slice(0, 10),
      title: `TRANSACTION REPORT — ${scopeLabel.toUpperCase()}`,
      recipient_block:
        'To,\nThe Counsellor & Executive Committee\nIEEE Computer Society Premier University Student Branch Chapter',
      subject_line: `Verified Income & Expenditure Statement (${scopeLabel})`,
      body: `Below is the itemized transaction report for ${scopeLabel}. Total recorded income is ${formatBdt(
        totalIncome
      )}, total expenditure is ${formatBdt(totalExpense)}, and the resulting net balance stands at ${formatBdt(
        netBalance
      )}.`,
      meta: {
        event_tag: filterEvent,
        table_rows: filtered.map((t) => ({
          date: t.tx_date,
          description: `${t.title}${t.notes ? ` (${t.notes})` : ''}`,
          type: t.tx_type,
          amount: t.amount_bdt,
        })),
      },
      signatory_name:
        session?.accountType === 'treasurer' ? 'Mahfuz Hossen Sami' : 'Sayeed Ibne Saif',
      signatory_title:
        session?.accountType === 'treasurer'
          ? 'Treasurer, IEEE CS PUSBC'
          : 'Chairperson, IEEE CS PUSBC',
    };
  };

  const handleSaveTransactionReport = () => {
    const draft = buildTransactionReportDraft();
    saveReport(draft);
    notify('Transaction report saved to Official Pad Archive!');
  };

  const openOnOfficialPad = () => {
    const draft = buildTransactionReportDraft();
    saveReport(draft);
    onSendToPad(draft);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e67e22]">
            Treasurer &amp; Chair Desk
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Transactions &amp; Costing Ledger</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Log income, expenses, bKash/Nagad TrxIDs, and detailed notes — export anytime on your Official Pad.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSaveTransactionReport}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Transaction Report
          </button>
          <button
            onClick={openOnOfficialPad}
            className="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> Official Pad PDF
          </button>
          <button
            onClick={exportCsv}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs font-semibold text-[#1c2430] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" /> CSV
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
            className="btn-cs px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Transaction
          </button>
        </div>
      </div>

      {/* Live Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Total Income <TrendingUp className="w-4 h-4 text-emerald-600" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1.5 tabular-nums">
            {formatBdt(totalIncome)}
          </p>
        </div>
        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Total Expenses <TrendingDown className="w-4 h-4 text-red-500" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-red-600 mt-1.5 tabular-nums">
            {formatBdt(totalExpense)}
          </p>
        </div>
        <div className="min-card p-4 border-t-4 border-t-[#f39c12]">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Net Balance <Wallet className="w-4 h-4 text-[#e67e22]" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {formatBdt(netBalance)}
          </p>
        </div>
        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500">Shown Entries</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {filtered.length}
          </p>
          <p className="text-[11px] text-slate-400">of {transactions.length} total</p>
        </div>
      </div>

      {/* Add / Edit Transaction Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="min-card p-5 space-y-4 border-t-4 border-t-[#f39c12]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1c2430]">
              {editingTxId ? 'Edit Transaction & Notes' : 'Record New Transaction'}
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
            {/* Income vs Expense toggle */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#f3f3ef] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTxType('income')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  txType === 'income' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                }`}
              >
                + Income
              </button>
              <button
                type="button"
                onClick={() => setTxType('expense')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  txType === 'expense' ? 'bg-red-600 text-white' : 'text-slate-600'
                }`}
              >
                - Expense
              </button>
            </div>

            <input
              type="number"
              required
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount in BDT (৳)"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold tabular-nums bg-[#fafaf8]"
            />

            <input
              type="date"
              required
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Standee & Certificate Printing / Bootcamp Registration Fees)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-[#fafaf8]"
            />

            <input
              value={eventTag}
              onChange={(e) => setEventTag(e.target.value)}
              placeholder="Event / Fund Tag"
              list="event-tags-list"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />
            <datalist id="event-tags-list">
              <option value="AI/ML Bootcamp 2026" />
              <option value="BPC 2026 Khagrachari" />
              <option value="General Chapter" />
              {eventTags.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>

            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (Printing, Snacks, Grant...)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as Transaction['payment_method'])}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="cash">Cash</option>
              <option value="bank">Bank / Grant</option>
            </select>

            <input
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder="TrxID / Invoice # (optional)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono bg-[#fafaf8]"
            />

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detailed Treasurer notes (vendor, breakdown, pending balance, who paid)..."
              className="sm:col-span-2 rounded-xl border border-slate-200 p-3 text-xs bg-[#fafaf8]"
            />

            <label className="rounded-xl border border-dashed border-slate-300 bg-[#fafaf8] px-3 py-2 text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#f39c12]">
              <Upload className="w-3.5 h-3.5 text-[#e67e22]" />
              {uploading ? 'Uploading...' : receiptUrl ? 'Receipt Attached ✓' : 'Attach Receipt'}
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleReceiptUpload(e.target.files?.[0])}
              />
            </label>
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
              {editingTxId ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transactions, notes, TrxID..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
          />
        </div>

        <div className="inline-flex bg-white border border-slate-200 p-0.5 rounded-xl">
          {(['all', 'income', 'expense'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                filterType === t ? 'bg-[#1c2430] text-white' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by event"
          value={filterEvent}
          onChange={(e) => setFilterEvent(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Events &amp; Funds</option>
          {eventTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {/* Full Transaction List */}
      <div className="space-y-2.5">
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className="min-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono font-semibold text-slate-400">
                  {tx.tx_date}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 text-[10px] font-bold">
                  {tx.event_tag}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase">
                  {tx.payment_method}
                  {tx.trx_id ? ` · ${tx.trx_id}` : ''}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#1c2430]">{tx.title}</h3>
              {tx.notes && <p className="text-xs text-slate-600 leading-relaxed">{tx.notes}</p>}
              <p className="text-[10px] text-slate-400">
                Category: {tx.category} · Updated by {tx.updated_by}
                {tx.receipt_url && (
                  <>
                    {' · '}
                    <a
                      href={tx.receipt_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 font-semibold inline-flex items-center gap-0.5 hover:underline"
                    >
                      Receipt <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <p
                className={`text-lg font-extrabold tabular-nums ${
                  tx.tx_type === 'income' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {tx.tx_type === 'income' ? '+' : '-'}
                {formatBdt(tx.amount_bdt)}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(tx)}
                  title="Edit transaction & notes"
                  className="p-2 rounded-xl bg-[#fafaf8] hover:bg-amber-50 text-slate-500 hover:text-[#e67e22] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteTransaction(tx.id)}
                  title="Delete transaction"
                  className="p-2 rounded-xl bg-[#fafaf8] hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="min-card p-10 text-center text-xs text-slate-400">
            No transactions match your current filter.
          </div>
        )}
      </div>
    </div>
  );
};
