import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { INITIAL_DEMO_DATA, type WorkspaceStoreData } from '../data/demoSeed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AccountType,
  ActiveSession,
  ChapterEvent,
  DailyUpdate,
  MailEntry,
  Meeting,
  PadReport,
  Transaction,
} from '../types';

const STORAGE_KEY = 'ieee_cs_pusbc_minimal_v4';
const DEMO_ACCOUNT_KEY = 'ieee_cs_pusbc_demo_account_v2';

const DEMO_ACCOUNTS: Record<AccountType, ActiveSession> = {
  admin: {
    email: 'ieeecspusbc@gmail.com',
    accountType: 'admin',
    displayName: 'Sayeed Ibne Saif (Chair / Admin)',
  },
  treasurer: {
    email: 'treasurer.ieeecspusbc@gmail.com',
    accountType: 'treasurer',
    displayName: 'Mahfuz Hossen Sami (Treasurer)',
  },
};

interface OpsContextValue extends WorkspaceStoreData {
  mode: 'live' | 'demo';
  loading: boolean;
  syncing: boolean;
  dbError: string | null;
  session: ActiveSession | null;
  isAdmin: boolean;
  toast: string | null;
  notify: (msg: string) => void;
  refreshLiveData: () => Promise<void>;
  // Auth (Strictly 2 logins: Admin & Treasurer — No Registration)
  switchDemoAccount: (type: AccountType) => void;
  signInEmail: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  resetDemoData: () => void;
  // Daily Updates & Todos
  addUpdate: (u: Omit<DailyUpdate, 'id' | 'author_name' | 'created_at'>) => void;
  toggleUpdateDone: (id: string) => void;
  toggleUpdatePin: (id: string) => void;
  deleteUpdate: (id: string) => void;
  // Events
  addEvent: (e: Omit<ChapterEvent, 'id' | 'created_at' | 'updated_at'>) => ChapterEvent;
  updateEvent: (id: string, patch: Partial<ChapterEvent>) => void;
  deleteEvent: (id: string) => void;
  // Meetings
  addMeeting: (m: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>) => Meeting;
  updateMeeting: (id: string, patch: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;
  // Mail Studio
  addMailEntry: (m: Omit<MailEntry, 'id' | 'created_at' | 'updated_at'>) => MailEntry;
  updateMailEntry: (id: string, patch: Partial<MailEntry>) => void;
  deleteMailEntry: (id: string) => void;
  // Official Pad Reports
  saveReport: (r: Omit<PadReport, 'id' | 'created_at' | 'updated_at'>, existingId?: string) => PadReport;
  deleteReport: (id: string) => void;
  nextRefNo: (prefix?: string) => string;
  // Transactions (Treasurer + Admin)
  addTransaction: (t: Omit<Transaction, 'id' | 'updated_by' | 'created_at' | 'updated_at'>) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
}

const OpsContext = createContext<OpsContextValue | null>(null);

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadDemoStore(): WorkspaceStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceStoreData;
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // fallback
  }
  return INITIAL_DEMO_DATA;
}

const EMPTY_DATA: WorkspaceStoreData = {
  updates: [],
  events: [],
  meetings: [],
  mails: [],
  reports: [],
  transactions: [],
};

export const OpsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mode: 'live' | 'demo' = isSupabaseConfigured ? 'live' : 'demo';
  const [data, setData] = useState<WorkspaceStoreData>(() =>
    mode === 'demo' ? loadDemoStore() : EMPTY_DATA
  );
  const [demoType, setDemoType] = useState<AccountType>(() => {
    const saved = localStorage.getItem(DEMO_ACCOUNT_KEY);
    return saved === 'treasurer' ? 'treasurer' : 'admin';
  });
  const [liveSession, setLiveSession] = useState<ActiveSession | null>(null);
  const [loading, setLoading] = useState<boolean>(mode === 'live');
  const [syncing, setSyncing] = useState<boolean>(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const realtimeTimer = useRef<number | null>(null);
  const loadedEmailRef = useRef<string | null>(null);

  const notify = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (mode === 'demo') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore quota
      }
    }
  }, [data, mode]);

  const fetchLiveData = useCallback(
    async (userEmail: string, silent = false) => {
      if (!supabase) return;
      if (silent) setSyncing(true);
      else setLoading(true);
      try {
        const [accRes, updRes, evRes, mtgRes, mailRes, repRes, txRes] = await Promise.all([
          supabase.from('app_accounts').select('*'),
          supabase
            .from('daily_updates')
            .select('*')
            .order('is_pinned', { ascending: false })
            .order('created_at', { ascending: false }),
          supabase.from('events').select('*').order('start_date', { ascending: false }),
          supabase.from('meetings').select('*').order('meeting_date', { ascending: false }),
          supabase.from('mail_entries').select('*').order('updated_at', { ascending: false }),
          supabase.from('pad_reports').select('*').order('updated_at', { ascending: false }),
          supabase
            .from('transactions')
            .select('*')
            .order('tx_date', { ascending: false })
            .order('created_at', { ascending: false }),
        ]);

        const accounts = (accRes.data || []) as {
          email: string;
          account_type: AccountType;
          display_name: string;
        }[];
        const matched = accounts.find(
          (a) => a.email.toLowerCase() === userEmail.toLowerCase()
        );
        const fallbackType: AccountType = userEmail.toLowerCase().includes('treasurer')
          ? 'treasurer'
          : 'admin';

        setLiveSession({
          email: userEmail,
          accountType: matched?.account_type || fallbackType,
          displayName:
            matched?.display_name ||
            (fallbackType === 'treasurer' ? 'Treasurer' : 'Chair / Admin'),
        });

        const transactions = !txRes.error && txRes.data
          ? (txRes.data as Transaction[]).map((tx) => ({
              ...tx,
              unit_rate: tx.unit_rate != null ? Number(tx.unit_rate) : null,
              quantity: tx.quantity != null ? Number(tx.quantity) : null,
              total_cost_bdt: tx.total_cost_bdt != null ? Number(tx.total_cost_bdt) : null,
              amount_bdt: Number(tx.amount_bdt) || 0,
            }))
          : null;

        const failedTables: string[] = [];
        if (updRes.error) failedTables.push(`daily_updates (${updRes.error.message})`);
        if (evRes.error) failedTables.push(`events (${evRes.error.message})`);
        if (mtgRes.error) failedTables.push(`meetings (${mtgRes.error.message})`);
        if (mailRes.error) failedTables.push(`mail_entries (${mailRes.error.message})`);
        if (repRes.error) failedTables.push(`pad_reports (${repRes.error.message})`);
        if (txRes.error) failedTables.push(`transactions (${txRes.error.message})`);

        setDbError(
          failedTables.length > 0
            ? `Database schema mismatch on: ${failedTables.join(' · ')}. Run supabase/fix_and_reset_tables.sql in Supabase SQL Editor.`
            : null
        );

        // Only overwrite each table when its query succeeded — never wipe data on transient error
        setData((prev) => ({
          updates: !updRes.error && updRes.data ? (updRes.data as DailyUpdate[]) : prev.updates,
          events: !evRes.error && evRes.data ? (evRes.data as ChapterEvent[]) : prev.events,
          meetings: !mtgRes.error && mtgRes.data ? (mtgRes.data as Meeting[]) : prev.meetings,
          mails: !mailRes.error && mailRes.data ? (mailRes.data as MailEntry[]) : prev.mails,
          reports: !repRes.error && repRes.data ? (repRes.data as PadReport[]) : prev.reports,
          transactions: transactions !== null ? transactions : prev.transactions,
        }));

        loadedEmailRef.current = userEmail;
      } catch {
        notify('Could not sync Supabase workspace');
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [notify]
  );

  const refreshLiveData = useCallback(async () => {
    if (mode === 'live' && liveSession?.email) {
      await fetchLiveData(liveSession.email, true);
      notify('Synced with database');
    }
  }, [mode, liveSession?.email, fetchLiveData, notify]);

  useEffect(() => {
    if (mode !== 'live' || !supabase) return;
    supabase.auth.getSession().then(({ data: s }) => {
      const email = s.session?.user?.email;
      if (email) {
        fetchLiveData(email, loadedEmailRef.current === email);
      } else {
        loadedEmailRef.current = null;
        setLiveSession(null);
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      // Ignore tab-focus token refreshes so switching browser tabs NEVER reloads the UI
      if (event === 'TOKEN_REFRESHED') return;

      if (event === 'SIGNED_OUT' || !s?.user?.email) {
        loadedEmailRef.current = null;
        setLiveSession(null);
        setData(EMPTY_DATA);
        setDbError(null);
        setLoading(false);
        return;
      }

      const email = s.user.email;
      // Supabase re-emits SIGNED_IN on window focus; skip reload if already loaded for this user
      if (loadedEmailRef.current === email) return;

      fetchLiveData(email, false);
    });
    return () => sub.subscription.unsubscribe();
  }, [mode, fetchLiveData]);

  useEffect(() => {
    if (mode !== 'live' || !supabase || !liveSession?.email) return;
    const trigger = () => {
      if (realtimeTimer.current) window.clearTimeout(realtimeTimer.current);
      realtimeTimer.current = window.setTimeout(() => {
        fetchLiveData(liveSession.email, true);
      }, 450);
    };
    const channel = supabase
      .channel('cs-pusbc-minimal-realtime')
      .on('postgres_changes', { event: '*', schema: 'public' }, trigger)
      .subscribe();
    return () => {
      if (realtimeTimer.current) window.clearTimeout(realtimeTimer.current);
      supabase?.removeChannel(channel);
    };
  }, [mode, liveSession?.email, fetchLiveData]);

  const session: ActiveSession | null = mode === 'live' ? liveSession : DEMO_ACCOUNTS[demoType];
  const isAdmin = session?.accountType === 'admin';

  const syncWrite = (p: PromiseLike<{ error: { message: string } | null }>) => {
    p.then(({ error }) => {
      if (error) {
        setDbError(`Save failed: ${error.message}`);
        notify(`Save failed: ${error.message}`);
      }
    });
  };

  const switchDemoAccount = (type: AccountType) => {
    setDemoType(type);
    localStorage.setItem(DEMO_ACCOUNT_KEY, type);
    notify(type === 'admin' ? 'Switched to Chair / Admin Login' : 'Switched to Treasurer Login');
  };

  const signInEmail = async (email: string, password: string): Promise<string | null> => {
    if (!supabase) return 'Supabase not configured';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setLiveSession(null);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(INITIAL_DEMO_DATA);
    notify('Demo data reset');
  };

  // --- DAILY UPDATES ---
  const addUpdate: OpsContextValue['addUpdate'] = (input) => {
    const item: DailyUpdate = {
      ...input,
      id: makeId(),
      author_name: session?.displayName || 'Chair / Admin',
      created_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, updates: [item, ...prev.updates] }));
    notify(item.kind === 'todo' ? 'Added to checklist' : 'Daily update posted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('daily_updates').insert(item));
  };

  const toggleUpdateDone = (id: string) => {
    let next = false;
    setData((prev) => ({
      ...prev,
      updates: prev.updates.map((u) => {
        if (u.id !== id) return u;
        next = !u.is_done;
        return { ...u, is_done: next };
      }),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('daily_updates').update({ is_done: next }).eq('id', id));
    }
  };

  const toggleUpdatePin = (id: string) => {
    let next = false;
    setData((prev) => ({
      ...prev,
      updates: prev.updates.map((u) => {
        if (u.id !== id) return u;
        next = !u.is_pinned;
        return { ...u, is_pinned: next };
      }),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('daily_updates').update({ is_pinned: next }).eq('id', id));
    }
  };

  const deleteUpdate = (id: string) => {
    setData((prev) => ({ ...prev, updates: prev.updates.filter((u) => u.id !== id) }));
    notify('Item deleted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('daily_updates').delete().eq('id', id));
  };

  // --- EVENTS ---
  const addEvent: OpsContextValue['addEvent'] = (input) => {
    const now = new Date().toISOString();
    const item: ChapterEvent = { ...input, id: makeId(), created_at: now, updated_at: now };
    setData((prev) => ({ ...prev, events: [item, ...prev.events] }));
    notify(`Event "${item.title}" created`);
    if (mode === 'live' && supabase) syncWrite(supabase.from('events').insert(item));
    return item;
  };

  const updateEvent: OpsContextValue['updateEvent'] = (id, patch) => {
    const updated_at = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...patch, updated_at } : e)),
    }));
    notify('Event updated');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('events').update({ ...patch, updated_at }).eq('id', id));
    }
  };

  const deleteEvent = (id: string) => {
    setData((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
    notify('Event deleted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('events').delete().eq('id', id));
  };

  // --- MEETINGS ---
  const addMeeting: OpsContextValue['addMeeting'] = (input) => {
    const now = new Date().toISOString();
    const item: Meeting = { ...input, id: makeId(), created_at: now, updated_at: now };
    setData((prev) => ({ ...prev, meetings: [item, ...prev.meetings] }));
    notify('Meeting minutes created');
    if (mode === 'live' && supabase) syncWrite(supabase.from('meetings').insert(item));
    return item;
  };

  const updateMeeting: OpsContextValue['updateMeeting'] = (id, patch) => {
    const updated_at = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) => (m.id === id ? { ...m, ...patch, updated_at } : m)),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('meetings').update({ ...patch, updated_at }).eq('id', id));
    }
  };

  const deleteMeeting = (id: string) => {
    setData((prev) => ({ ...prev, meetings: prev.meetings.filter((m) => m.id !== id) }));
    notify('Meeting deleted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('meetings').delete().eq('id', id));
  };

  // --- MAIL STUDIO ---
  const addMailEntry: OpsContextValue['addMailEntry'] = (input) => {
    const now = new Date().toISOString();
    const item: MailEntry = { ...input, id: makeId(), created_at: now, updated_at: now };
    setData((prev) => ({ ...prev, mails: [item, ...prev.mails] }));
    notify(item.kind === 'template' ? 'Email template saved' : 'Previous email archived');
    if (mode === 'live' && supabase) syncWrite(supabase.from('mail_entries').insert(item));
    return item;
  };

  const updateMailEntry: OpsContextValue['updateMailEntry'] = (id, patch) => {
    const updated_at = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      mails: prev.mails.map((m) => (m.id === id ? { ...m, ...patch, updated_at } : m)),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('mail_entries').update({ ...patch, updated_at }).eq('id', id));
    }
  };

  const deleteMailEntry = (id: string) => {
    setData((prev) => ({ ...prev, mails: prev.mails.filter((m) => m.id !== id) }));
    notify('Mail entry deleted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('mail_entries').delete().eq('id', id));
  };

  // --- REPORTS & OFFICIAL PAD ---
  const nextRefNo = (prefix = 'DOC') => {
    const year = new Date().getFullYear();
    const num = String(data.reports.length + data.meetings.length + 1).padStart(3, '0');
    return `IEEE-CS-PUSBC/${year}/${prefix}-${num}`;
  };

  const saveReport: OpsContextValue['saveReport'] = (input, existingId) => {
    const now = new Date().toISOString();
    if (existingId) {
      let saved!: PadReport;
      setData((prev) => ({
        ...prev,
        reports: prev.reports.map((r) => {
          if (r.id !== existingId) return r;
          saved = { ...r, ...input, updated_at: now };
          return saved;
        }),
      }));
      notify('Official Pad document updated');
      if (mode === 'live' && supabase) {
        syncWrite(supabase.from('pad_reports').update({ ...input, updated_at: now }).eq('id', existingId));
      }
      return saved || { ...input, id: existingId, created_at: now, updated_at: now };
    }
    const item: PadReport = { ...input, id: makeId(), created_at: now, updated_at: now };
    setData((prev) => ({ ...prev, reports: [item, ...prev.reports] }));
    notify('Saved to Official Pad Archive');
    if (mode === 'live' && supabase) syncWrite(supabase.from('pad_reports').insert(item));
    return item;
  };

  const deleteReport = (id: string) => {
    setData((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== id) }));
    notify('Report removed');
    if (mode === 'live' && supabase) syncWrite(supabase.from('pad_reports').delete().eq('id', id));
  };

  // --- TRANSACTIONS (TREASURER + ADMIN) ---
  const addTransaction: OpsContextValue['addTransaction'] = (input) => {
    const now = new Date().toISOString();
    const item: Transaction = {
      ...input,
      id: makeId(),
      updated_by: session?.displayName || 'Treasurer',
      created_at: now,
      updated_at: now,
    };
    setData((prev) => ({ ...prev, transactions: [item, ...prev.transactions] }));
    notify('Transaction saved to Ledger');
    if (mode === 'live' && supabase) syncWrite(supabase.from('transactions').insert(item));
  };

  const updateTransaction: OpsContextValue['updateTransaction'] = (id, patch) => {
    const updated_at = new Date().toISOString();
    const updated_by = session?.displayName || 'Treasurer';
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === id ? { ...tx, ...patch, updated_by, updated_at } : tx
      ),
    }));
    notify('Transaction updated');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('transactions').update({ ...patch, updated_by, updated_at }).eq('id', id));
    }
  };

  const deleteTransaction = (id: string) => {
    setData((prev) => ({ ...prev, transactions: prev.transactions.filter((tx) => tx.id !== id) }));
    notify('Transaction deleted');
    if (mode === 'live' && supabase) syncWrite(supabase.from('transactions').delete().eq('id', id));
  };

  return (
    <OpsContext.Provider
      value={{
        ...data,
        mode,
        loading,
        syncing,
        dbError,
        session,
        isAdmin,
        toast,
        notify,
        refreshLiveData,
        switchDemoAccount,
        signInEmail,
        signOut,
        resetDemoData,
        addUpdate,
        toggleUpdateDone,
        toggleUpdatePin,
        deleteUpdate,
        addEvent,
        updateEvent,
        deleteEvent,
        addMeeting,
        updateMeeting,
        deleteMeeting,
        addMailEntry,
        updateMailEntry,
        deleteMailEntry,
        saveReport,
        deleteReport,
        nextRefNo,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </OpsContext.Provider>
  );
};

export function useOps() {
  const ctx = useContext(OpsContext);
  if (!ctx) throw new Error('useOps must be used inside OpsProvider');
  return ctx;
}
