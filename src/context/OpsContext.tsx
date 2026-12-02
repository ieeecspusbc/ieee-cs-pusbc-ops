import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_DEMO_DATA, type DemoStoreData } from '../data/demoSeed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ChapterEvent,
  ChapterNote,
  ChapterRole,
  CreativeAsset,
  CreativeStatus,
  Directive,
  EventRegistration,
  EventSession,
  FinanceItem,
  FinanceStatus,
  IssueStatus,
  Meeting,
  MeetingRsvp,
  MemberStatus,
  Profile,
  RsvpStatus,
  TaskIssue,
} from '../types';

const STORAGE_KEY = 'ieee_cs_pusbc_ops_v1';
const ROLE_STORAGE_KEY = 'ieee_cs_pusbc_demo_user';

interface OpsContextValue extends DemoStoreData {
  mode: 'live' | 'demo';
  loading: boolean;
  syncing: boolean;
  currentUser: Profile | null;
  toast: string | null;
  notify: (msg: string) => void;
  refreshLiveData: () => Promise<void>;
  // Auth
  switchDemoUser: (userId: string) => void;
  signInEmail: (email: string, password: string) => Promise<string | null>;
  signUpEmail: (
    fullName: string,
    email: string,
    password: string,
    requestedRole: ChapterRole
  ) => Promise<string | null>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateOwnProfileRequest: (
    requestedRole: ChapterRole,
    semester: string,
    phone: string
  ) => Promise<void>;
  resetDemoData: () => void;
  // Helpers
  getMemberName: (id?: string | null) => string;
  // Directives
  addDirective: (d: Omit<Directive, 'id' | 'created_by' | 'acknowledged_by' | 'created_at'>) => void;
  toggleAckDirective: (directiveId: string) => void;
  deleteDirective: (directiveId: string) => void;
  // Meetings
  addMeeting: (
    m: Omit<Meeting, 'id' | 'created_by' | 'created_at' | 'mom_markdown'> & {
      alsoPostDirective?: boolean;
    }
  ) => void;
  updateMeetingMom: (meetingId: string, mom: string, status?: Meeting['status']) => void;
  setRsvp: (meetingId: string, status: RsvpStatus, reason?: string) => void;
  toggleAttendance: (meetingId: string, userId: string) => void;
  // Events & Sessions
  addEvent: (e: Omit<ChapterEvent, 'id' | 'lead_id' | 'committee_year'>) => void;
  updateEventStatus: (
    eventId: string,
    status: ChapterEvent['status'],
    vtools_reported?: boolean
  ) => void;
  addSession: (s: Omit<EventSession, 'id'>) => void;
  toggleSessionDone: (sessionId: string) => void;
  // Finance & Registrations
  addFinanceItem: (item: Omit<FinanceItem, 'id' | 'submitted_by' | 'created_at' | 'status'>) => void;
  updateFinanceStatus: (itemId: string, status: FinanceStatus) => void;
  addRegistration: (reg: Omit<EventRegistration, 'id'>) => void;
  updateRegistrationPayment: (
    regId: string,
    payment_status: EventRegistration['payment_status'],
    trx_id?: string
  ) => void;
  // Creative & Social
  addCreativeAsset: (
    asset: Omit<
      CreativeAsset,
      'id' | 'created_by' | 'created_at' | 'platforms_posted' | 'post_links' | 'brand_checklist'
    >
  ) => void;
  updateCreativeAsset: (assetId: string, patch: Partial<CreativeAsset>) => void;
  transitionCreativeStatus: (assetId: string, status: CreativeStatus, review_note?: string) => void;
  // Tasks, Issues & Notes
  addTaskIssue: (t: Omit<TaskIssue, 'id' | 'created_by' | 'created_at'>) => void;
  updateTaskStatus: (taskId: string, status: IssueStatus) => void;
  addChapterNote: (
    n: Omit<ChapterNote, 'id' | 'updated_by' | 'updated_at' | 'committee_year'>
  ) => void;
  // Committee Management
  updateMemberRoleStatus: (userId: string, role: ChapterRole, status: MemberStatus) => void;
}

const OpsContext = createContext<OpsContextValue | null>(null);

function makeId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadDemoStore(): DemoStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoStoreData;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_DEMO_DATA;
}

const EMPTY_LIVE_DATA: DemoStoreData = {
  profiles: [],
  directives: [],
  meetings: [],
  rsvps: [],
  events: [],
  sessions: [],
  financeItems: [],
  registrations: [],
  creativeAssets: [],
  tasksIssues: [],
  chapterNotes: [],
};

export const OpsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mode: 'live' | 'demo' = isSupabaseConfigured ? 'live' : 'demo';
  const [data, setData] = useState<DemoStoreData>(() =>
    mode === 'demo' ? loadDemoStore() : EMPTY_LIVE_DATA
  );
  const [demoUserId, setDemoUserId] = useState<string>(() => {
    return localStorage.getItem(ROLE_STORAGE_KEY) || 'u-chair';
  });
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [liveUser, setLiveUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(mode === 'live');
  const [syncing, setSyncing] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const realtimeTimer = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist Demo Mode changes
  useEffect(() => {
    if (mode === 'demo') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore quota errors
      }
    }
  }, [data, mode]);

  const fetchLiveData = useCallback(async (uid: string, silent = false) => {
    if (!supabase) return;
    if (silent) setSyncing(true);
    else setLoading(true);
    try {
      const [
        profilesRes,
        directivesRes,
        meetingsRes,
        rsvpsRes,
        eventsRes,
        sessionsRes,
        financeRes,
        regsRes,
        creativeRes,
        tasksRes,
        notesRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').order('full_name'),
        supabase
          .from('directives')
          .select('*')
          .order('is_pinned', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase.from('meetings').select('*').order('scheduled_at', { ascending: true }),
        supabase.from('meeting_rsvps').select('*'),
        supabase.from('events').select('*').order('start_date', { ascending: false }),
        supabase.from('event_sessions').select('*').order('session_number', { ascending: true }),
        supabase.from('finance_items').select('*').order('created_at', { ascending: false }),
        supabase.from('event_registrations').select('*').order('created_at', { ascending: false }),
        supabase.from('creative_assets').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks_issues').select('*').order('created_at', { ascending: false }),
        supabase
          .from('chapter_notes')
          .select('*')
          .order('is_pinned', { ascending: false })
          .order('updated_at', { ascending: false }),
      ]);

      const profiles = (profilesRes.data as Profile[]) || [];
      const me = profiles.find((p) => p.id === uid) || null;
      setLiveUser(me);

      const financeItems = ((financeRes.data as FinanceItem[]) || []).map((f) => ({
        ...f,
        estimated_bdt: Number(f.estimated_bdt) || 0,
        actual_bdt: Number(f.actual_bdt) || 0,
      }));

      const registrations = ((regsRes.data as EventRegistration[]) || []).map((r) => ({
        ...r,
        fee_bdt: Number(r.fee_bdt) || 0,
      }));

      setData({
        profiles,
        directives: (directivesRes.data as Directive[]) || [],
        meetings: (meetingsRes.data as Meeting[]) || [],
        rsvps: (rsvpsRes.data as MeetingRsvp[]) || [],
        events: (eventsRes.data as ChapterEvent[]) || [],
        sessions: (sessionsRes.data as EventSession[]) || [],
        financeItems,
        registrations,
        creativeAssets: (creativeRes.data as CreativeAsset[]) || [],
        tasksIssues: (tasksRes.data as TaskIssue[]) || [],
        chapterNotes: (notesRes.data as ChapterNote[]) || [],
      });
    } catch {
      notify('Could not refresh live Supabase data');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [notify]);

  const refreshLiveData = useCallback(async () => {
    if (mode === 'live' && authUserId) {
      await fetchLiveData(authUserId, true);
      notify('Workspace synced');
    }
  }, [mode, authUserId, fetchLiveData, notify]);

  // Auth listener for Live Mode
  useEffect(() => {
    if (mode !== 'live' || !supabase) return;

    supabase.auth.getSession().then(({ data: sessionData }) => {
      const uid = sessionData.session?.user?.id || null;
      setAuthUserId(uid);
      if (uid) fetchLiveData(uid);
      else {
        setLiveUser(null);
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id || null;
      setAuthUserId(uid);
      if (uid) fetchLiveData(uid);
      else {
        setLiveUser(null);
        setData(EMPTY_LIVE_DATA);
        setLoading(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [mode, fetchLiveData]);

  // Live Supabase Realtime Subscription (auto-sync across all connected members)
  useEffect(() => {
    if (mode !== 'live' || !supabase || !authUserId) return;

    const scheduleSync = () => {
      if (realtimeTimer.current) window.clearTimeout(realtimeTimer.current);
      realtimeTimer.current = window.setTimeout(() => {
        fetchLiveData(authUserId, true);
      }, 450);
    };

    const channel = supabase
      .channel('cs-pusbc-ops-realtime')
      .on('postgres_changes', { event: '*', schema: 'public' }, scheduleSync)
      .subscribe();

    return () => {
      if (realtimeTimer.current) window.clearTimeout(realtimeTimer.current);
      supabase?.removeChannel(channel);
    };
  }, [mode, authUserId, fetchLiveData]);

  const syncWrite = (promiseLike: PromiseLike<{ error: { message: string } | null }>) => {
    promiseLike.then(({ error }) => {
      if (error) {
        notify(`Permission / sync error: ${error.message}`);
        if (authUserId) fetchLiveData(authUserId, true);
      }
    });
  };

  const currentUser = useMemo(() => {
    if (mode === 'live') return liveUser;
    return data.profiles.find((p) => p.id === demoUserId) || data.profiles[0] || null;
  }, [mode, liveUser, data.profiles, demoUserId]);

  const switchDemoUser = (userId: string) => {
    setDemoUserId(userId);
    localStorage.setItem(ROLE_STORAGE_KEY, userId);
    const target = data.profiles.find((p) => p.id === userId);
    if (target) notify(`Switched view to ${target.full_name} (${target.role.replace('_', ' ')})`);
  };

  const signInEmail = async (email: string, password: string): Promise<string | null> => {
    if (!supabase) return 'Supabase not configured';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const signUpEmail = async (
    fullName: string,
    email: string,
    password: string,
    requestedRole: ChapterRole
  ): Promise<string | null> => {
    if (!supabase) return 'Supabase not configured';
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, requested_role: requestedRole } },
    });
    return error ? error.message : null;
  };

  const signInGoogle = async () => {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setLiveUser(null);
    setAuthUserId(null);
  };

  const updateOwnProfileRequest = async (
    requestedRole: ChapterRole,
    semester: string,
    phone: string
  ) => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === currentUser.id
          ? { ...p, requested_role: requestedRole, semester, phone }
          : p
      ),
    }));
    if (mode === 'live' && supabase) {
      const { error } = await supabase
        .from('profiles')
        .update({ requested_role: requestedRole, semester, phone })
        .eq('id', currentUser.id);
      if (error) {
        notify(`Could not update request: ${error.message}`);
        return;
      }
      if (authUserId) await fetchLiveData(authUserId, true);
    }
    notify('Access request details saved');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(INITIAL_DEMO_DATA);
    notify('Demo workspace reset to default IEEE CS PUSBC data');
  };

  const getMemberName = (id?: string | null) => {
    if (!id) return 'Unassigned';
    return data.profiles.find((p) => p.id === id)?.full_name || 'Committee Member';
  };

  // --- MUTATIONS ---

  const addDirective: OpsContextValue['addDirective'] = (input) => {
    if (!currentUser) return;
    const item: Directive = {
      ...input,
      id: makeId('dir'),
      created_by: currentUser.id,
      acknowledged_by: [currentUser.id],
      created_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, directives: [item, ...prev.directives] }));
    notify('Directive posted to Command Feed');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('directives').insert(item));
    }
  };

  const toggleAckDirective = (directiveId: string) => {
    if (!currentUser) return;
    let updatedAck: string[] = [];
    setData((prev) => ({
      ...prev,
      directives: prev.directives.map((d) => {
        if (d.id !== directiveId) return d;
        const exists = d.acknowledged_by.includes(currentUser.id);
        updatedAck = exists
          ? d.acknowledged_by.filter((id) => id !== currentUser.id)
          : [...d.acknowledged_by, currentUser.id];
        return { ...d, acknowledged_by: updatedAck };
      }),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(
        supabase.from('directives').update({ acknowledged_by: updatedAck }).eq('id', directiveId)
      );
    }
  };

  const deleteDirective = (directiveId: string) => {
    setData((prev) => ({
      ...prev,
      directives: prev.directives.filter((d) => d.id !== directiveId),
    }));
    notify('Directive removed');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('directives').delete().eq('id', directiveId));
    }
  };

  const addMeeting: OpsContextValue['addMeeting'] = ({ alsoPostDirective, ...input }) => {
    if (!currentUser) return;
    const meeting: Meeting = {
      ...input,
      id: makeId('mtg'),
      mom_markdown: '',
      created_by: currentUser.id,
      created_at: new Date().toISOString(),
    };
    const autoRsvp: MeetingRsvp = {
      id: makeId('rsvp'),
      meeting_id: meeting.id,
      user_id: currentUser.id,
      rsvp_status: 'going',
      attended: false,
      updated_at: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      meetings: [meeting, ...prev.meetings],
      rsvps: [...prev.rsvps, autoRsvp],
    }));
    if (mode === 'live' && supabase) {
      supabase
        .from('meetings')
        .insert(meeting)
        .then(({ error }) => {
          if (error) {
            notify(`Meeting error: ${error.message}`);
            return;
          }
          supabase?.from('meeting_rsvps').insert(autoRsvp).then(() => {});
        });
    }
    if (alsoPostDirective) {
      addDirective({
        title: `Meeting Scheduled: ${meeting.title}`,
        body: `Scheduled for ${new Date(meeting.scheduled_at).toLocaleString()}. ${
          meeting.meet_link
            ? `Google Meet: ${meeting.meet_link}`
            : `Venue: ${meeting.location || 'Academic Building #4'}`
        }. Please confirm your RSVP in Meetings.`,
        priority: 'urgent',
        is_pinned: true,
        target_roles: ['all'],
        linked_meeting_id: meeting.id,
      });
    } else {
      notify('Meeting scheduled');
    }
  };

  const updateMeetingMom = (
    meetingId: string,
    mom_markdown: string,
    status?: Meeting['status']
  ) => {
    setData((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) =>
        m.id === meetingId ? { ...m, mom_markdown, status: status ?? m.status } : m
      ),
    }));
    notify('Minutes of Meeting saved');
    if (mode === 'live' && supabase) {
      const patch: Partial<Meeting> = { mom_markdown };
      if (status) patch.status = status;
      syncWrite(supabase.from('meetings').update(patch).eq('id', meetingId));
    }
  };

  const setRsvp = (meetingId: string, rsvp_status: RsvpStatus, reason = '') => {
    if (!currentUser) return;
    const existing = data.rsvps.find(
      (r) => r.meeting_id === meetingId && r.user_id === currentUser.id
    );
    const updated: MeetingRsvp = existing
      ? { ...existing, rsvp_status, reason, updated_at: new Date().toISOString() }
      : {
          id: makeId('rsvp'),
          meeting_id: meetingId,
          user_id: currentUser.id,
          rsvp_status,
          reason,
          attended: false,
          updated_at: new Date().toISOString(),
        };
    setData((prev) => ({
      ...prev,
      rsvps: existing
        ? prev.rsvps.map((r) => (r.id === existing.id ? updated : r))
        : [...prev.rsvps, updated],
    }));
    notify(`RSVP updated: ${rsvp_status.toUpperCase()}`);
    if (mode === 'live' && supabase) {
      syncWrite(
        supabase.from('meeting_rsvps').upsert(updated, { onConflict: 'meeting_id,user_id' })
      );
    }
  };

  const toggleAttendance = (meetingId: string, userId: string) => {
    const existing = data.rsvps.find((r) => r.meeting_id === meetingId && r.user_id === userId);
    const updated: MeetingRsvp = existing
      ? { ...existing, attended: !existing.attended, updated_at: new Date().toISOString() }
      : {
          id: makeId('rsvp'),
          meeting_id: meetingId,
          user_id: userId,
          rsvp_status: 'going',
          attended: true,
          updated_at: new Date().toISOString(),
        };
    setData((prev) => ({
      ...prev,
      rsvps: existing
        ? prev.rsvps.map((r) => (r.id === existing.id ? updated : r))
        : [...prev.rsvps, updated],
    }));
    if (mode === 'live' && supabase) {
      syncWrite(
        supabase.from('meeting_rsvps').upsert(updated, { onConflict: 'meeting_id,user_id' })
      );
    }
  };

  const addEvent: OpsContextValue['addEvent'] = (input) => {
    if (!currentUser) return;
    const ev: ChapterEvent = {
      ...input,
      id: makeId('ev'),
      lead_id: currentUser.id,
      committee_year: new Date().getFullYear(),
    };
    setData((prev) => ({ ...prev, events: [ev, ...prev.events] }));
    notify(`Event "${ev.title}" created`);
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('events').insert(ev));
    }
  };

  const updateEventStatus = (
    eventId: string,
    status: ChapterEvent['status'],
    vtools_reported?: boolean
  ) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId
          ? {
              ...e,
              status,
              vtools_reported:
                vtools_reported !== undefined ? vtools_reported : e.vtools_reported,
            }
          : e
      ),
    }));
    notify('Event updated');
    if (mode === 'live' && supabase) {
      const patch: Partial<ChapterEvent> = { status };
      if (vtools_reported !== undefined) patch.vtools_reported = vtools_reported;
      syncWrite(supabase.from('events').update(patch).eq('id', eventId));
    }
  };

  const addSession: OpsContextValue['addSession'] = (input) => {
    const sess: EventSession = { ...input, id: makeId('sess') };
    setData((prev) => ({ ...prev, sessions: [...prev.sessions, sess] }));
    notify('Session added to event timeline');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('event_sessions').insert(sess));
    }
  };

  const toggleSessionDone = (sessionId: string) => {
    let nextVal = false;
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => {
        if (s.id !== sessionId) return s;
        nextVal = !s.completed;
        return { ...s, completed: nextVal };
      }),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('event_sessions').update({ completed: nextVal }).eq('id', sessionId));
    }
  };

  const addFinanceItem: OpsContextValue['addFinanceItem'] = (input) => {
    if (!currentUser) return;
    const isExec = ['treasurer', 'chairperson'].includes(currentUser.role);
    const item: FinanceItem = {
      ...input,
      id: makeId('fin'),
      status:
        isExec && currentUser.role === 'chairperson'
          ? 'approved'
          : isExec
            ? 'verified'
            : 'pending_verify',
      submitted_by: currentUser.id,
      verified_by: isExec ? currentUser.id : null,
      approved_by: currentUser.role === 'chairperson' ? currentUser.id : null,
      created_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, financeItems: [item, ...prev.financeItems] }));
    notify('Finance entry recorded');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('finance_items').insert(item));
    }
  };

  const updateFinanceStatus = (itemId: string, status: FinanceStatus) => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      financeItems: prev.financeItems.map((f) => {
        if (f.id !== itemId) return f;
        return {
          ...f,
          status,
          verified_by: status === 'verified' ? currentUser.id : f.verified_by,
          approved_by: status === 'approved' ? currentUser.id : f.approved_by,
        };
      }),
    }));
    notify(`Finance entry marked as ${status.replace('_', ' ')}`);
    if (mode === 'live' && supabase) {
      const patch: Partial<FinanceItem> = { status };
      if (status === 'verified') patch.verified_by = currentUser.id;
      if (status === 'approved') patch.approved_by = currentUser.id;
      syncWrite(supabase.from('finance_items').update(patch).eq('id', itemId));
    }
  };

  const addRegistration: OpsContextValue['addRegistration'] = (input) => {
    const reg: EventRegistration = { ...input, id: makeId('reg') };
    setData((prev) => ({ ...prev, registrations: [reg, ...prev.registrations] }));
    notify('Participant registration added');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('event_registrations').insert(reg));
    }
  };

  const updateRegistrationPayment: OpsContextValue['updateRegistrationPayment'] = (
    regId,
    payment_status,
    trx_id
  ) => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) =>
        r.id === regId
          ? {
              ...r,
              payment_status,
              trx_id: trx_id !== undefined ? trx_id : r.trx_id,
              verified_by: payment_status === 'paid' ? currentUser.id : r.verified_by,
            }
          : r
      ),
    }));
    notify(`Payment status updated to ${payment_status.toUpperCase()}`);
    if (mode === 'live' && supabase) {
      syncWrite(
        supabase
          .from('event_registrations')
          .update({ payment_status, trx_id, verified_by: currentUser.id })
          .eq('id', regId)
      );
    }
  };

  const addCreativeAsset: OpsContextValue['addCreativeAsset'] = (input) => {
    if (!currentUser) return;
    const asset: CreativeAsset = {
      ...input,
      id: makeId('ca'),
      brand_checklist: {
        pu_sb_logo: false,
        cs_pusbc_logo: false,
        brand_colors: false,
        no_ai_sensitive: true,
      },
      platforms_posted: {
        facebook: false,
        instagram: false,
        linkedin: false,
        youtube: false,
      },
      post_links: {},
      created_by: currentUser.id,
      created_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, creativeAssets: [asset, ...prev.creativeAssets] }));
    notify('Design brief created');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('creative_assets').insert(asset));
    }
  };

  const updateCreativeAsset = (assetId: string, patch: Partial<CreativeAsset>) => {
    setData((prev) => ({
      ...prev,
      creativeAssets: prev.creativeAssets.map((a) => (a.id === assetId ? { ...a, ...patch } : a)),
    }));
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('creative_assets').update(patch).eq('id', assetId));
    }
  };

  const transitionCreativeStatus = (
    assetId: string,
    status: CreativeStatus,
    review_note?: string
  ) => {
    const patch: Partial<CreativeAsset> = { status };
    if (review_note !== undefined) patch.review_note = review_note;
    updateCreativeAsset(assetId, patch);
    notify(`Design moved to ${status.replace('_', ' ')}`);
  };

  const addTaskIssue: OpsContextValue['addTaskIssue'] = (input) => {
    if (!currentUser) return;
    const item: TaskIssue = {
      ...input,
      id: makeId('ti'),
      created_by: currentUser.id,
      created_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, tasksIssues: [item, ...prev.tasksIssues] }));
    notify('Item added to Issues & Tasks');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('tasks_issues').insert(item));
    }
  };

  const updateTaskStatus = (taskId: string, status: IssueStatus) => {
    setData((prev) => ({
      ...prev,
      tasksIssues: prev.tasksIssues.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
    notify(`Status updated to ${status.replace('_', ' ')}`);
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('tasks_issues').update({ status }).eq('id', taskId));
    }
  };

  const addChapterNote: OpsContextValue['addChapterNote'] = (input) => {
    if (!currentUser) return;
    const note: ChapterNote = {
      ...input,
      id: makeId('note'),
      committee_year: new Date().getFullYear(),
      updated_by: currentUser.id,
      updated_at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, chapterNotes: [note, ...prev.chapterNotes] }));
    notify('Chapter note saved');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('chapter_notes').insert(note));
    }
  };

  const updateMemberRoleStatus = (userId: string, role: ChapterRole, status: MemberStatus) => {
    setData((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === userId ? { ...p, role, status } : p)),
    }));
    notify('Committee member updated');
    if (mode === 'live' && supabase) {
      syncWrite(supabase.from('profiles').update({ role, status }).eq('id', userId));
    }
  };

  return (
    <OpsContext.Provider
      value={{
        ...data,
        mode,
        loading,
        syncing,
        currentUser,
        toast,
        notify,
        refreshLiveData,
        switchDemoUser,
        signInEmail,
        signUpEmail,
        signInGoogle,
        signOut,
        updateOwnProfileRequest,
        resetDemoData,
        getMemberName,
        addDirective,
        toggleAckDirective,
        deleteDirective,
        addMeeting,
        updateMeetingMom,
        setRsvp,
        toggleAttendance,
        addEvent,
        updateEventStatus,
        addSession,
        toggleSessionDone,
        addFinanceItem,
        updateFinanceStatus,
        addRegistration,
        updateRegistrationPayment,
        addCreativeAsset,
        updateCreativeAsset,
        transitionCreativeStatus,
        addTaskIssue,
        updateTaskStatus,
        addChapterNote,
        updateMemberRoleStatus,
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
