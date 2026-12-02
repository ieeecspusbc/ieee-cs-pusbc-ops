import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  Receipt,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Upload,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { uploadChapterAsset } from '../lib/cloudinary';
import {
  canApproveFinance,
  canManageRegistrations,
  canVerifyFinance,
} from '../lib/permissions';
import { formatBdt } from '../lib/whatsappFormat';
import type { EventRegistration, FinanceType } from '../types';

export const FinancePage: React.FC = () => {
  const {
    currentUser,
    financeItems,
    registrations,
    events,
    getMemberName,
    addFinanceItem,
    updateFinanceStatus,
    addRegistration,
    updateRegistrationPayment,
    notify,
  } = useOps();

  const [subTab, setSubTab] = useState<'ledger' | 'registrations'>('ledger');
  const [filterEventId, setFilterEventId] = useState<string>('all');
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [showNewReg, setShowNewReg] = useState(false);

  // Finance form
  const [entryType, setEntryType] = useState<FinanceType>('expense');
  const [eventId, setEventId] = useState<string>(events[0]?.id || '');
  const [category, setCategory] = useState('printing');
  const [title, setTitle] = useState('');
  const [estimated, setEstimated] = useState('');
  const [actual, setActual] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  // Registration form
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pDept, setPDept] = useState('CSE');
  const [pFee, setPFee] = useState('300');
  const [pMethod, setPMethod] = useState<EventRegistration['payment_method']>('bkash');
  const [pTrx, setPTrx] = useState('');

  if (!currentUser) return null;

  const canVerify = canVerifyFinance(currentUser.role);
  const canApprove = canApproveFinance(currentUser.role);
  const canRegs = canManageRegistrations(currentUser.role);

  const visibleLedger = financeItems.filter((f) =>
    filterEventId === 'all' ? true : f.event_id === filterEventId
  );
  const visibleRegs = registrations.filter((r) =>
    filterEventId === 'all' ? true : r.event_id === filterEventId
  );

  const totalIncome = visibleLedger
    .filter((f) => f.entry_type === 'income' && f.status !== 'rejected')
    .reduce((sum, f) => sum + (f.actual_bdt || f.estimated_bdt), 0);
  const totalEstimatedExp = visibleLedger
    .filter((f) => f.entry_type === 'expense' && f.status !== 'rejected')
    .reduce((sum, f) => sum + f.estimated_bdt, 0);
  const totalActualExp = visibleLedger
    .filter((f) => f.entry_type === 'expense' && f.status !== 'rejected')
    .reduce((sum, f) => sum + f.actual_bdt, 0);
  const netBalance = totalIncome - totalActualExp;

  const handleReceiptUpload = async (file?: File) => {
    if (!file) return;
    setUploadingReceipt(true);
    try {
      const res = await uploadChapterAsset(file, 'cs-pusbc-receipts');
      setReceiptUrl(res.previewUrl);
      notify('Receipt attached');
    } catch {
      notify('Failed to upload receipt');
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleAddFinance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addFinanceItem({
      event_id: eventId || null,
      entry_type: entryType,
      category,
      title: title.trim(),
      estimated_bdt: Number(estimated) || 0,
      actual_bdt: Number(actual) || 0,
      receipt_url: receiptUrl || undefined,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setEstimated('');
    setActual('');
    setNotes('');
    setReceiptUrl('');
    setShowNewEntry(false);
  };

  const handleAddReg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    addRegistration({
      event_id: eventId || events[0]?.id || 'ev-1',
      participant_name: pName.trim(),
      email: pEmail.trim(),
      phone: pPhone.trim(),
      department: pDept.trim(),
      fee_bdt: Number(pFee) || 0,
      payment_status: pTrx.trim() ? 'paid' : 'unpaid',
      payment_method: pMethod,
      trx_id: pTrx.trim() || undefined,
      verified_by: pTrx.trim() ? currentUser.id : null,
    });
    setPName('');
    setPEmail('');
    setPPhone('');
    setPTrx('');
    setShowNewReg(false);
  };

  const exportCsv = () => {
    const headers = [
      'Type',
      'Event',
      'Category',
      'Title',
      'Estimated_BDT',
      'Actual_BDT',
      'Status',
      'Submitted_By',
      'Notes',
    ];
    const rows = visibleLedger.map((f) => [
      f.entry_type,
      events.find((e) => e.id === f.event_id)?.title || 'General',
      f.category,
      `"${f.title.replace(/"/g, '""')}"`,
      f.estimated_bdt,
      f.actual_bdt,
      f.status,
      getMemberName(f.submitted_by),
      `"${(f.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IEEE_CS_PUSBC_Finance_2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Finance CSV exported for IEEE audit!');
  };

  const paidRegsCount = visibleRegs.filter((r) => r.payment_status === 'paid').length;
  const collectedRegFees = visibleRegs
    .filter((r) => r.payment_status === 'paid')
    .reduce((sum, r) => sum + r.fee_bdt, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2c3e50]">Budget, Costings & Pricing</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Treasurer ledger for event budgets, receipts, approvals, and participant bKash/Nagad fee tracking.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCsv}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#f39c12] text-xs font-semibold text-[#2c3e50] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#e67e22]" /> Export CSV
          </button>
          <button
            onClick={() => {
              setSubTab('ledger');
              setShowNewEntry((v) => !v);
            }}
            className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Submit Costing / Entry
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="cs-card p-4">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Income & Grants <TrendingUp className="w-4 h-4 text-emerald-600" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2 tabular-nums">
            {formatBdt(totalIncome)}
          </p>
        </div>
        <div className="cs-card p-4">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Planned Costing <Receipt className="w-4 h-4 text-[#e67e22]" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#2c3e50] mt-2 tabular-nums">
            {formatBdt(totalEstimatedExp)}
          </p>
        </div>
        <div className="cs-card p-4">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Actual Spent <TrendingDown className="w-4 h-4 text-red-500" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-red-600 mt-2 tabular-nums">
            {formatBdt(totalActualExp)}
          </p>
        </div>
        <div className="cs-card cs-card-accent p-4">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Net Balance <Wallet className="w-4 h-4 text-[#f39c12]" />
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#2c3e50] mt-2 tabular-nums">
            {formatBdt(netBalance)}
          </p>
        </div>
      </div>

      {/* Subtabs & Event Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl">
          <button
            onClick={() => setSubTab('ledger')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              subTab === 'ledger' ? 'cs-gradient text-white' : 'text-slate-600'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" /> Costings & Receipts ({visibleLedger.length})
          </button>
          <button
            onClick={() => setSubTab('registrations')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              subTab === 'registrations' ? 'cs-gradient text-white' : 'text-slate-600'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Registration Fees ({paidRegsCount}/{visibleRegs.length} Paid)
          </button>
        </div>

        <select
          aria-label="Filter finance by event"
          value={filterEventId}
          onChange={(e) => setFilterEventId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#2c3e50]"
        >
          <option value="all">All Events & Grants</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      {subTab === 'ledger' ? (
        <div className="space-y-4">
          {showNewEntry && (
            <form onSubmit={handleAddFinance} className="cs-card cs-card-accent p-5 space-y-3.5">
              <h3 className="text-sm font-bold text-[#2c3e50]">
                Record Costing, Expense or Income Entry
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as FinanceType)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                >
                  <option value="expense">Expense / Costing</option>
                  <option value="income">Income / Grant / Fees</option>
                </select>
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="">General Chapter Fund</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="printing">Printing & Banners</option>
                  <option value="snacks">Refreshments / Food</option>
                  <option value="crest">Crests & Gifts</option>
                  <option value="equipment">Hardware / Solar / Lab</option>
                  <option value="registration">Registration Fees</option>
                  <option value="grant">IEEE Grant / Sponsorship</option>
                  <option value="other">Other</option>
                </select>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Line item description (e.g., 50x Certificates & Standee)"
                  className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={estimated}
                  onChange={(e) => setEstimated(e.target.value)}
                  placeholder="Estimated Amount (৳ BDT)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  value={actual}
                  onChange={(e) => setActual(e.target.value)}
                  placeholder="Actual Spent/Received (৳ BDT)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
                />
                <label className="rounded-xl border border-dashed border-slate-300 bg-[#f8f9fb] px-3 py-2 text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#f39c12]">
                  <Upload className="w-3.5 h-3.5 text-[#e67e22]" />
                  {uploadingReceipt ? 'Uploading...' : receiptUrl ? 'Receipt Attached ✓' : 'Attach Receipt'}
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => handleReceiptUpload(e.target.files?.[0])}
                  />
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Vendor name, invoice note, or payment method..."
                  className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewEntry(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Save Entry
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {visibleLedger.map((item) => {
              const ev = events.find((e) => e.id === item.event_id);
              return (
                <div
                  key={item.id}
                  className="cs-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.entry_type === 'income'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {item.entry_type} · {item.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'verified'
                              ? 'bg-blue-100 text-blue-700'
                              : item.status === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                      {ev && <span className="text-xs font-semibold text-[#e67e22]">{ev.title}</span>}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-[#2c3e50]">{item.title}</h4>
                    {item.notes && <p className="text-xs text-slate-600">{item.notes}</p>}
                    <p className="text-[11px] text-slate-400">
                      Submitted by {getMemberName(item.submitted_by)}
                      {item.receipt_url && (
                        <>
                          {' · '}
                          <a
                            href={item.receipt_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#0066cc] font-semibold inline-flex items-center gap-0.5 hover:underline"
                          >
                            View Receipt <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <div className="text-right tabular-nums">
                      <p className="text-[10px] uppercase font-bold text-slate-400">
                        Est: {formatBdt(item.estimated_bdt)}
                      </p>
                      <p
                        className={`text-lg font-extrabold ${
                          item.entry_type === 'income' ? 'text-emerald-700' : 'text-[#2c3e50]'
                        }`}
                      >
                        {formatBdt(item.actual_bdt || item.estimated_bdt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {canVerify && item.status === 'pending_verify' && (
                        <button
                          onClick={() => updateFinanceStatus(item.id, 'verified')}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Verify (Treasurer)
                        </button>
                      )}
                      {canApprove && (item.status === 'verified' || item.status === 'pending_verify') && (
                        <button
                          onClick={() => updateFinanceStatus(item.id, 'approved')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve (Chair)
                        </button>
                      )}
                      {canVerify && item.status !== 'approved' && item.status !== 'rejected' && (
                        <button
                          onClick={() => updateFinanceStatus(item.id, 'rejected')}
                          className="p-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                          title="Reject"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Participant Pricing & Registration Fee Tracker */
        <div className="space-y-4">
          <div className="cs-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Confirmed Registration Collection</p>
              <p className="text-lg font-extrabold text-emerald-700 tabular-nums">
                {formatBdt(collectedRegFees)} collected · {paidRegsCount} of {visibleRegs.length} paid
              </p>
            </div>
            {canRegs && (
              <button
                onClick={() => setShowNewReg((v) => !v)}
                className="btn-cs-primary px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Participant Fee
              </button>
            )}
          </div>

          {showNewReg && canRegs && (
            <form onSubmit={handleAddReg} className="cs-card cs-card-accent p-5 grid sm:grid-cols-3 gap-3">
              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Participant Full Name"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={pEmail}
                onChange={(e) => setPEmail(e.target.value)}
                placeholder="Email"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={pPhone}
                onChange={(e) => setPPhone(e.target.value)}
                placeholder="Phone (01XXX-XXXXXX)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={pDept}
                onChange={(e) => setPDept(e.target.value)}
                placeholder="Dept & Sem (e.g., CSE 5th)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={pFee}
                onChange={(e) => setPFee(e.target.value)}
                placeholder="Fee (৳ BDT)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
              <div className="flex gap-2">
                <select
                  value={pMethod}
                  onChange={(e) => setPMethod(e.target.value as EventRegistration['payment_method'])}
                  className="rounded-xl border border-slate-200 px-2 py-2 text-xs bg-white"
                >
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="cash">Cash</option>
                  <option value="bank">Bank</option>
                </select>
                <input
                  value={pTrx}
                  onChange={(e) => setPTrx(e.target.value)}
                  placeholder="TrxID (optional)"
                  className="flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewReg(false)}
                  className="px-4 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-cs-primary px-4 py-1.5 rounded-xl text-xs cursor-pointer">
                  Save Participant
                </button>
              </div>
            </form>
          )}

          <div className="cs-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Dept / Contact</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Method & TrxID</th>
                  <th className="px-4 py-3 text-right">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRegs.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-[#2c3e50]">{reg.participant_name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {reg.department} · {reg.phone}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums">{formatBdt(reg.fee_bdt)}</td>
                    <td className="px-4 py-3 uppercase text-slate-600">
                      {reg.payment_method}{' '}
                      {reg.trx_id && (
                        <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                          {reg.trx_id}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canRegs ? (
                        <select
                          aria-label="Update payment status"
                          value={reg.payment_status}
                          onChange={(e) =>
                            updateRegistrationPayment(
                              reg.id,
                              e.target.value as EventRegistration['payment_status']
                            )
                          }
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                            reg.payment_status === 'paid'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : reg.payment_status === 'partial'
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-red-50 border-red-200 text-red-700'
                          }`}
                        >
                          <option value="unpaid">Unpaid</option>
                          <option value="partial">Partial</option>
                          <option value="paid">Paid ✓</option>
                          <option value="waived">Waived</option>
                        </select>
                      ) : (
                        <span className="font-bold uppercase">{reg.payment_status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
