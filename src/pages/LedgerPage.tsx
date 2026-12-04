import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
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
  UserCheck,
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
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'due'>('all');
  const [filterEvent, setFilterEvent] = useState<string>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Transaction Form Fields (supports Rate × Qty, Total Cost vs Paid/Received, and Holder)
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [eventTag, setEventTag] = useState('AI/ML Bootcamp 2026');
  const [category, setCategory] = useState('Swag & Printing');
  const [unitRate, setUnitRate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [holder, setHolder] = useState('');
  const [method, setMethod] = useState<Transaction['payment_method']>('cash');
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

  const getDue = (tx: Transaction) => {
    const total = tx.total_cost_bdt != null ? tx.total_cost_bdt : tx.amount_bdt;
    return Math.max(0, total - tx.amount_bdt);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filterType === 'income' && t.tx_type !== 'income') return false;
      if (filterType === 'expense' && t.tx_type !== 'expense') return false;
      if (filterType === 'due' && getDue(t) <= 0) return false;
      if (filterEvent !== 'ALL' && t.event_tag !== filterEvent) return false;
      if (q) {
        return (
          t.title.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.event_tag.toLowerCase().includes(q) ||
          t.trx_id.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.holder || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, search, filterType, filterEvent]);

  // Accurate Financial Summary
  const totalReceived = filtered
    .filter((t) => t.tx_type === 'income')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const totalIncomeDue = filtered
    .filter((t) => t.tx_type === 'income')
    .reduce((sum, t) => sum + getDue(t), 0);

  const totalPaidOut = filtered
    .filter((t) => t.tx_type === 'expense')
    .reduce((sum, t) => sum + t.amount_bdt, 0);
  const totalPlannedExpense = filtered
    .filter((t) => t.tx_type === 'expense')
    .reduce((sum, t) => sum + (t.total_cost_bdt != null ? t.total_cost_bdt : t.amount_bdt), 0);
  const totalExpenseDue = Math.max(0, totalPlannedExpense - totalPaidOut);
  const inFundNow = totalReceived - totalPaidOut;

  // Holder / Custodian breakdown (for income funds held by e.g. Sayeed, Sami)
  const holderBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    filtered
      .filter((t) => t.tx_type === 'income' && t.holder)
      .forEach((t) => {
        const key = t.holder!.trim();
        map.set(key, (map.get(key) || 0) + t.amount_bdt);
      });
    return Array.from(map.entries());
  }, [filtered]);

  const recalcFromRateQty = (rStr: string, qStr: string) => {
    const r = Number(rStr);
    const q = Number(qStr);
    if (r > 0 && q > 0) {
      setTotalCost(String(r * q));
    }
  };

  const resetForm = () => {
    setEditingTxId(null);
    setTxType('expense');
    setTxDate(new Date().toISOString().slice(0, 10));
    setTitle('');
    setEventTag(filterEvent !== 'ALL' ? filterEvent : events[0]?.title || 'AI/ML Bootcamp 2026');
    setCategory('Swag & Printing');
    setUnitRate('');
    setQuantity('');
    setTotalCost('');
    setAmountPaid('');
    setHolder('');
    setMethod('cash');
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
    setUnitRate(tx.unit_rate != null ? String(tx.unit_rate) : '');
    setQuantity(tx.quantity != null ? String(tx.quantity) : '');
    setTotalCost(tx.total_cost_bdt != null ? String(tx.total_cost_bdt) : String(tx.amount_bdt));
    setAmountPaid(String(tx.amount_bdt));
    setHolder(tx.holder || '');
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
    if (!title.trim()) return;
    const paidNum = Number(amountPaid) || 0;
    const totalNum = totalCost !== '' ? Number(totalCost) || 0 : paidNum;

    const payload = {
      tx_type: txType,
      tx_date: txDate,
      title: title.trim(),
      event_tag: eventTag.trim() || 'General Chapter',
      category: category.trim() || 'Other',
      unit_rate: unitRate !== '' ? Number(unitRate) : null,
      quantity: quantity !== '' ? Number(quantity) : null,
      total_cost_bdt: totalNum,
      amount_bdt: paidNum,
      holder: holder.trim(),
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

  const handleMarkFullyPaid = (tx: Transaction) => {
    const targetTotal = tx.total_cost_bdt != null ? tx.total_cost_bdt : tx.amount_bdt;
    updateTransaction(tx.id, {
      amount_bdt: targetTotal,
      tx_date: new Date().toISOString().slice(0, 10),
    });
  };

  const exportCsv = () => {
    const headers = [
      'Date',
      'Type',
      'Event',
      'Category',
      'Item',
      'Rate_BDT',
      'Qty',
      'Total_Cost_BDT',
      'Paid_Received_BDT',
      'Due_BDT',
      'Holder',
      'Method',
      'TrxID',
      'Notes',
    ];
    const rows = filtered.map((t) => {
      const total = t.total_cost_bdt != null ? t.total_cost_bdt : t.amount_bdt;
      return [
        t.tx_date,
        t.tx_type,
        `"${t.event_tag.replace(/"/g, '""')}"`,
        t.category,
        `"${t.title.replace(/"/g, '""')}"`,
        t.unit_rate ?? '',
        t.quantity ?? '',
        total,
        t.amount_bdt,
        Math.max(0, total - t.amount_bdt),
        `"${(t.holder || '').replace(/"/g, '""')}"`,
        t.payment_method,
        t.trx_id,
        `"${t.notes.replace(/"/g, '""')}"`,
      ];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IEEE_CS_PUSBC_Finance_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Finance ledger exported as CSV');
  };

  const buildTransactionReportDraft = (): Omit<PadReport, 'id' | 'created_at' | 'updated_at'> => {
    const scopeLabel = filterEvent === 'ALL' ? 'All Chapter Funds' : filterEvent;
    const holderSummary =
      holderBreakdown.length > 0
        ? ` Fund custody breakdown: ${holderBreakdown
            .map(([name, amt]) => `${name} (${formatBdt(amt)})`)
            .join(', ')}.`
        : '';

    return {
      doc_type: 'financial_report',
      ref_no: '',
      doc_date: new Date().toISOString().slice(0, 10),
      title: `FINANCIAL & COSTING REPORT — ${scopeLabel.toUpperCase()}`,
      recipient_block:
        'To,\nThe Counsellor & Executive Committee\nIEEE Computer Society Premier University Student Branch Chapter',
      subject_line: `Updated Income, Costing & Fund Statement (${scopeLabel})`,
      body: `This statement presents the up-to-date financial record for ${scopeLabel}. Total funds received stand at ${formatBdt(
        totalReceived
      )}${totalIncomeDue > 0 ? ` (with ${formatBdt(totalIncomeDue)} registration due)` : ''}, total paid expenses stand at ${formatBdt(
        totalPaidOut
      )} out of ${formatBdt(totalPlannedExpense)} total budgeted costings, leaving ${formatBdt(
        inFundNow
      )} currently in fund and ${formatBdt(totalExpenseDue)} remaining payable to vendors.${holderSummary}`,
      meta: {
        event_tag: filterEvent,
        table_rows: filtered.map((t) => ({
          date: t.tx_date,
          description: `${t.title}${t.notes ? ` — ${t.notes}` : ''}`,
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
            Treasurer &amp; Chair Finance Desk
          </p>
          <h1 className="text-2xl font-extrabold text-[#1c2430]">Transactions, Costings &amp; Dues</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track rate × qty costings, partial/full payments, remaining dues, and who holds each fund.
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
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </div>

      {/* Live Financial Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Total Received <TrendingUp className="w-4 h-4 text-emerald-600" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1.5 tabular-nums">
            {formatBdt(totalReceived)}
          </p>
          {totalIncomeDue > 0 && (
            <p className="text-[11px] text-amber-700 font-semibold mt-0.5 tabular-nums">
              +{formatBdt(totalIncomeDue)} reg. due
            </p>
          )}
        </div>

        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Paid Out (Spent) <TrendingDown className="w-4 h-4 text-red-500" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-red-600 mt-1.5 tabular-nums">
            {formatBdt(totalPaidOut)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            of {formatBdt(totalPlannedExpense)} total costing
          </p>
        </div>

        <div className="min-card p-4 border-t-4 border-t-[#f39c12]">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            In Fund Now <Wallet className="w-4 h-4 text-[#e67e22]" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1c2430] mt-1.5 tabular-nums">
            {formatBdt(inFundNow)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Cash / Mobile / Bank on hand</p>
        </div>

        <div className="min-card p-4">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
            Remaining Vendor Due <Clock className="w-4 h-4 text-amber-600" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-1.5 tabular-nums">
            {formatBdt(totalExpenseDue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            Projected left: {formatBdt(inFundNow - totalExpenseDue)}
          </p>
        </div>
      </div>

      {/* Custodian / Holder Breakdown Pill Strip */}
      {holderBreakdown.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-[#e67e22]" /> Fund Custody:
          </span>
          {holderBreakdown.map(([name, amt]) => (
            <span
              key={name}
              className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#1c2430] tabular-nums"
            >
              {name}: <strong className="text-emerald-700">{formatBdt(amt)}</strong>
            </span>
          ))}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="min-card p-5 space-y-4 border-t-4 border-t-[#f39c12]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1c2430]">
              {editingTxId ? 'Edit Costing / Transaction' : 'Add New Income or Costing Entry'}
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
            {/* Income vs Expense */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#f3f3ef] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTxType('income')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  txType === 'income' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                }`}
              >
                + Income / Fund
              </button>
              <button
                type="button"
                onClick={() => setTxType('expense')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  txType === 'expense' ? 'bg-red-600 text-white' : 'text-slate-600'
                }`}
              >
                - Costing / Expense
              </button>
            </div>

            <input
              type="date"
              required
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <input
              value={eventTag}
              onChange={(e) => setEventTag(e.target.value)}
              placeholder="Event Name"
              list="event-tags-list"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-[#fafaf8]"
            />
            <datalist id="event-tags-list">
              {eventTags.map((t) => (
                <option key={t} value={t} />
              ))}
              <option value="General Chapter" />
            </datalist>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Item / Description (e.g., A5 Notebook, Mobile Stand, IEEE Reg Fee)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-[#fafaf8]"
            />

            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (Swag, Crest, Registration, Fund...)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            {/* Rate x Qty -> Total Cost vs Paid */}
            <input
              type="number"
              min={0}
              step="0.01"
              value={unitRate}
              onChange={(e) => {
                setUnitRate(e.target.value);
                recalcFromRateQty(e.target.value, quantity);
              }}
              placeholder="Rate / Piece (৳, optional)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums bg-[#fafaf8]"
            />

            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                recalcFromRateQty(unitRate, e.target.value);
              }}
              placeholder="Quantity (optional)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums bg-[#fafaf8]"
            />

            <input
              type="number"
              min={0}
              step="0.01"
              value={totalCost}
              onChange={(e) => setTotalCost(e.target.value)}
              placeholder={txType === 'income' ? 'Expected Total (৳)' : 'Total Cost (৳)'}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold tabular-nums bg-[#fafaf8]"
            />

            <input
              type="number"
              required
              min={0}
              step="0.01"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder={txType === 'income' ? 'Received So Far (৳)' : 'Paid So Far (৳, 0 if unpaid)'}
              className="rounded-xl border border-[#f39c12] px-3 py-2 text-sm font-bold tabular-nums bg-amber-50/40"
            />

            <input
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              placeholder="Holder / Paid By (e.g., Sayeed, Sami, Hameem)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-[#fafaf8]"
            />

            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as Transaction['payment_method'])}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="cash">Cash</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="bank">Bank / University Fund</option>
            </select>

            <input
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder="TrxID / Receipt # (optional)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono bg-[#fafaf8]"
            />

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (vendor details, remaining participants, batch payment reference...)"
              className="sm:col-span-2 rounded-xl border border-slate-200 p-2.5 text-xs bg-[#fafaf8]"
            />

            <label className="sm:col-span-3 rounded-xl border border-dashed border-slate-300 bg-[#fafaf8] px-3 py-2 text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#f39c12]">
              <Upload className="w-3.5 h-3.5 text-[#e67e22]" />
              {uploading ? 'Uploading...' : receiptUrl ? 'Receipt Attached ✓' : 'Attach Receipt / Invoice Photo (Optional)'}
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
              {editingTxId ? 'Update Entry' : 'Save Entry'}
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
            placeholder="Search items, holder (Sayeed/Sami), notes, TrxID..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#f39c12]"
          />
        </div>

        <div className="inline-flex bg-white border border-slate-200 p-0.5 rounded-xl">
          {(
            [
              ['all', 'All'],
              ['income', 'Income'],
              ['expense', 'Costings'],
              ['due', 'Has Due'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilterType(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                filterType === id ? 'bg-[#1c2430] text-white' : 'text-slate-600'
              }`}
            >
              {label}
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

      {/* Full Transaction & Costing List */}
      <div className="space-y-2.5">
        {filtered.map((tx) => {
          const total = tx.total_cost_bdt != null ? tx.total_cost_bdt : tx.amount_bdt;
          const due = Math.max(0, total - tx.amount_bdt);
          const status =
            due <= 0 ? 'paid' : tx.amount_bdt > 0 ? 'partial' : 'unpaid';

          return (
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
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      status === 'paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : status === 'partial'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {status === 'paid'
                      ? tx.tx_type === 'income'
                        ? 'Received'
                        : 'Paid'
                      : status === 'partial'
                        ? `Partial (Due ${formatBdt(due)})`
                        : `Unpaid (Due ${formatBdt(due)})`}
                  </span>
                  {tx.holder && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {tx.holder}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-[#1c2430]">
                  {tx.title}
                  {tx.quantity && tx.unit_rate ? (
                    <span className="ml-2 text-xs font-medium text-slate-500 tabular-nums">
                      ({tx.quantity} × ৳{tx.unit_rate})
                    </span>
                  ) : tx.quantity ? (
                    <span className="ml-2 text-xs font-medium text-slate-500 tabular-nums">
                      ({tx.quantity} pcs)
                    </span>
                  ) : null}
                </h3>

                {tx.notes && <p className="text-xs text-slate-600 leading-relaxed">{tx.notes}</p>}

                <p className="text-[10px] text-slate-400">
                  {tx.category} · {tx.payment_method.toUpperCase()}
                  {tx.trx_id ? ` · ${tx.trx_id}` : ''} · Updated by {tx.updated_by}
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

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="text-right tabular-nums">
                  {total !== tx.amount_bdt && (
                    <p className="text-[10px] font-bold text-slate-400">
                      Total: {formatBdt(total)}
                    </p>
                  )}
                  <p
                    className={`text-base sm:text-lg font-extrabold ${
                      tx.tx_type === 'income' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {tx.tx_type === 'income' ? '+' : '-'}
                    {formatBdt(tx.amount_bdt)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {due > 0 && (
                    <button
                      onClick={() => handleMarkFullyPaid(tx)}
                      title="Mark 100% Paid / Received"
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => openEdit(tx)}
                    title="Edit amount, paid, due, or notes"
                    className="p-2 rounded-xl bg-[#fafaf8] hover:bg-amber-50 text-slate-500 hover:text-[#e67e22] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteTransaction(tx.id)}
                    title="Delete entry"
                    className="p-2 rounded-xl bg-[#fafaf8] hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="min-card p-10 text-center text-xs text-slate-400">
            No transactions match your current filter.
          </div>
        )}
      </div>
    </div>
  );
};
