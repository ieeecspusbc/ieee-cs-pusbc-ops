export type ChapterRole =
  | 'chairperson'
  | 'vice_chair'
  | 'general_secretary'
  | 'treasurer'
  | 'graphics_designer'
  | 'social_media'
  | 'public_relations'
  | 'advisor'
  | 'volunteer';

export type MemberStatus = 'pending' | 'active' | 'alumni';
export type PriorityLevel = 'low' | 'normal' | 'urgent' | 'critical';
export type MeetingMode = 'google_meet' | 'in_person' | 'hybrid';
export type MeetingStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type RsvpStatus = 'going' | 'late' | 'absent';
export type EventCategory = 'bootcamp' | 'workshop' | 'seminar' | 'competition' | 'bpc_grant' | 'other';
export type EventStatus = 'planning' | 'registration_open' | 'ongoing' | 'completed';
export type FinanceType = 'income' | 'expense';
export type FinanceStatus = 'pending_verify' | 'verified' | 'approved' | 'rejected';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'waived';
export type CreativeStatus =
  | 'requested'
  | 'in_design'
  | 'in_review'
  | 'revision_needed'
  | 'approved'
  | 'published';
export type IssueKind = 'task' | 'issue' | 'member_update';
export type IssueStatus = 'open' | 'in_progress' | 'blocked' | 'resolved';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: ChapterRole;
  requested_role?: ChapterRole;
  committee_year: number;
  status: MemberStatus;
  semester?: string;
  avatar_url?: string;
}

export interface Directive {
  id: string;
  title: string;
  body: string;
  priority: PriorityLevel;
  is_pinned: boolean;
  target_roles: string[];
  linked_meeting_id?: string | null;
  created_by: string;
  acknowledged_by: string[];
  created_at: string;
}

export interface MeetingRsvp {
  id: string;
  meeting_id: string;
  user_id: string;
  rsvp_status: RsvpStatus;
  reason?: string;
  attended: boolean;
  updated_at: string;
}

export interface Meeting {
  id: string;
  title: string;
  scheduled_at: string;
  mode: MeetingMode;
  meet_link?: string;
  location?: string;
  agenda: string[];
  mom_markdown: string;
  status: MeetingStatus;
  created_by: string;
  created_at: string;
}

export interface EventSession {
  id: string;
  event_id: string;
  session_number: number;
  title: string;
  mode: MeetingMode;
  scheduled_at: string;
  speaker_name: string;
  location_or_link: string;
  completed: boolean;
}

export interface ChapterEvent {
  id: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  description: string;
  start_date: string;
  end_date: string;
  venue: string;
  microsite_url?: string;
  form_url?: string;
  vtools_reported: boolean;
  lead_id: string;
  committee_year: number;
}

export interface FinanceItem {
  id: string;
  event_id?: string | null;
  entry_type: FinanceType;
  category: string;
  title: string;
  estimated_bdt: number;
  actual_bdt: number;
  receipt_url?: string;
  status: FinanceStatus;
  submitted_by: string;
  verified_by?: string | null;
  approved_by?: string | null;
  notes?: string;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  participant_name: string;
  email: string;
  phone: string;
  department: string;
  fee_bdt: number;
  payment_status: PaymentStatus;
  payment_method: 'bkash' | 'nagad' | 'cash' | 'bank';
  trx_id?: string;
  verified_by?: string | null;
}

export interface BrandChecklist {
  pu_sb_logo: boolean;
  cs_pusbc_logo: boolean;
  brand_colors: boolean;
  no_ai_sensitive: boolean;
}

export interface CreativeAsset {
  id: string;
  event_id?: string | null;
  title: string;
  asset_type: 'poster' | 'carousel' | 'reel' | 'banner' | 'certificate' | 'condolence';
  brief: string;
  deadline: string;
  status: CreativeStatus;
  assigned_to?: string | null;
  preview_url?: string;
  download_url?: string;
  source_drive_url?: string;
  brand_checklist: BrandChecklist;
  caption: string;
  hashtags: string[];
  platforms_posted: {
    facebook: boolean;
    instagram: boolean;
    linkedin: boolean;
    youtube: boolean;
  };
  post_links: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  review_note?: string;
  created_by: string;
  created_at: string;
}

export interface TaskIssue {
  id: string;
  kind: IssueKind;
  title: string;
  description: string;
  event_id?: string | null;
  meeting_id?: string | null;
  priority: PriorityLevel;
  status: IssueStatus;
  assigned_role?: ChapterRole | null;
  assigned_to?: string | null;
  created_by: string;
  due_at?: string;
  created_at: string;
}

export interface ChapterNote {
  id: string;
  title: string;
  category: 'sop' | 'template' | 'brand_kit' | 'handover' | 'general';
  content_markdown: string;
  attachment_url?: string;
  committee_year: number;
  is_pinned: boolean;
  updated_by: string;
  updated_at: string;
}

export type AppTab =
  | 'desk'
  | 'meetings'
  | 'events'
  | 'creative'
  | 'finance'
  | 'issues'
  | 'committee';
