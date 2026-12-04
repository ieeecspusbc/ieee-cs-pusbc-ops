export type AccountType = 'admin' | 'treasurer';

export interface ActiveSession {
  email: string;
  accountType: AccountType;
  displayName: string;
}

export interface DailyUpdate {
  id: string;
  kind: 'update' | 'todo';
  tag: 'general' | 'event' | 'campus' | 'urgent';
  title: string;
  body: string;
  is_pinned: boolean;
  is_done: boolean;
  due_date?: string | null;
  author_name: string;
  created_at: string;
}

export type EventCategory =
  | 'bootcamp'
  | 'workshop'
  | 'seminar'
  | 'competition'
  | 'bpc_grant'
  | 'other';

export interface ChapterEvent {
  id: string;
  title: string;
  category: EventCategory;
  status: 'upcoming' | 'ongoing' | 'completed';
  start_date: string;
  end_date?: string | null;
  event_time: string;
  venue: string;
  speakers: string;
  ieee_attendees: string;
  non_ieee_attendees: string;
  microsite_url: string;
  form_url: string;
  poster_url?: string;
  description: string;
  highlights: string;
  created_at: string;
  updated_at: string;
}

export interface Meeting {
  id: string;
  title: string;
  meeting_date: string;
  mode: 'google_meet' | 'in_person' | 'hybrid';
  meet_link: string;
  location: string;
  attendees: string[];
  agenda: string[];
  minutes_body: string;
  decisions: string[];
  ref_no: string;
  created_at: string;
  updated_at: string;
}

export type MailCategory =
  | 'permission'
  | 'invitation'
  | 'sponsorship'
  | 'ieee_official'
  | 'student_notice'
  | 'thank_you';

export interface MailEntry {
  id: string;
  kind: 'previous_mail' | 'template';
  category: MailCategory;
  title: string;
  recipient_hint: string;
  subject: string;
  body: string;
  variables: string[];
  analysis_notes: string;
  created_at: string;
  updated_at: string;
}

export type PadDocType =
  | 'event_report'
  | 'official_letter'
  | 'notice'
  | 'financial_report'
  | 'meeting_minutes';

export interface PadReport {
  id: string;
  doc_type: PadDocType;
  ref_no: string;
  doc_date: string;
  title: string;
  recipient_block: string;
  subject_line: string;
  body: string;
  meta: {
    venue?: string;
    event_date?: string;
    ieee_attendees?: string;
    non_ieee_attendees?: string;
    event_tag?: string;
    table_rows?: {
      date: string;
      description: string;
      type: 'income' | 'expense';
      amount: number;
      total_cost?: number;
      qty_rate?: string;
      holder?: string;
    }[];
  };
  signatory_name: string;
  signatory_title: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  tx_type: 'income' | 'expense';
  tx_date: string;
  title: string;
  event_tag: string;
  category: string;
  unit_rate?: number | null;
  quantity?: number | null;
  total_cost_bdt?: number | null;
  amount_bdt: number; // Paid (for expense) or Received (for income)
  holder?: string;
  payment_method: 'bkash' | 'nagad' | 'cash' | 'bank';
  trx_id: string;
  notes: string;
  receipt_url: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

export type AppTab = 'today' | 'events' | 'minutes' | 'mail' | 'reports' | 'ledger';
