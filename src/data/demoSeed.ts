import type {
  ChapterEvent,
  DailyUpdate,
  MailEntry,
  Meeting,
  PadReport,
  Transaction,
} from '../types';

export interface WorkspaceStoreData {
  updates: DailyUpdate[];
  events: ChapterEvent[];
  meetings: Meeting[];
  mails: MailEntry[];
  reports: PadReport[];
  transactions: Transaction[];
}

export const INITIAL_DEMO_DATA: WorkspaceStoreData = {
  updates: [
    {
      id: 'upd-1',
      kind: 'update',
      tag: 'urgent',
      title: 'AI/ML Bootcamp Session 1 — Google Meet & Lab Checklist Ready',
      body: 'Confirmed 40 shortlisted participants. Treasurer verifying final 4 bKash transactions tonight; Session 1 slides and Meet link ready for Friday 8:00 PM.',
      is_pinned: true,
      is_done: false,
      author_name: 'Sayeed Ibne Saif (Chair)',
      created_at: '2026-12-04T10:30:00+06:00',
    },
    {
      id: 'upd-2',
      kind: 'update',
      tag: 'campus',
      title: 'Registrar Office Approved Lab 2 Booking for December Sessions',
      body: 'Formal room permission letter signed on our official pad. Pick up HDMI adapter from CSE dept office before Session 3.',
      is_pinned: false,
      is_done: false,
      author_name: 'Sayeed Ibne Saif (Chair)',
      created_at: '2026-12-03T16:15:00+06:00',
    },
    {
      id: 'todo-1',
      kind: 'todo',
      tag: 'event',
      title: 'Send Khagrachari BPC 2026 hardware quotation summary to Advisor',
      body: '',
      is_pinned: false,
      is_done: false,
      due_date: '2026-12-06',
      author_name: 'Sayeed Ibne Saif (Chair)',
      created_at: '2026-12-04T09:00:00+06:00',
    },
    {
      id: 'todo-2',
      kind: 'todo',
      tag: 'general',
      title: 'Download November Financial Statement on Official Pad for Counsellor',
      body: '',
      is_pinned: false,
      is_done: false,
      due_date: '2026-12-05',
      author_name: 'Sayeed Ibne Saif (Chair)',
      created_at: '2026-12-04T11:00:00+06:00',
    },
  ],

  events: [
    {
      id: 'ev-1',
      title: 'AI/ML Bootcamp 2026',
      category: 'bootcamp',
      status: 'ongoing',
      start_date: '2026-12-04',
      end_date: '2026-12-26',
      event_time: '8:00 PM (Online) / 3:00 PM (Lab)',
      venue: 'Academic Building #4, CSE Lab 2 & Google Meet',
      speakers: 'Sayeed Ibne Saif, Kingshuk Dhar & CS Mentors',
      ieee_attendees: '18',
      non_ieee_attendees: '22',
      microsite_url: 'https://aimlbootcamp2026.vercel.app',
      form_url: 'https://forms.gle/6w4sdLNp1fKX3Ziv6',
      description:
        '8-Session Hands-on Research Bootcamp (3 Online + 5 In-Person) covering Python, Data Analysis, Supervised ML, Model Evaluation, and Streamlit/GitHub deployment for Premier University engineering students.',
      highlights:
        '• 40 shortlisted participants confirmed and onboarded into cohort roster.\n• Endorsement Reel with Registrar Mohammad Iftekhar Monir crossed 900+ organic views.\n• Dedicated Vercel microsite and GitHub project pipeline launched.',
      created_at: '2026-11-08T18:00:00+06:00',
      updated_at: '2026-12-04T12:00:00+06:00',
    },
    {
      id: 'ev-2',
      title: 'BPC 2026 Khagrachari',
      category: 'bpc_grant',
      status: 'upcoming',
      start_date: '2027-01-15',
      end_date: '2027-06-30',
      event_time: 'Full-Day Program',
      venue: 'Khagrachari Hill District, Chattogram Division',
      speakers: 'IEEE CS PUSBC BPC Project Team & Advisors',
      ieee_attendees: '12',
      non_ieee_attendees: '50',
      microsite_url: 'https://ieeepusb.org/cs',
      form_url: '',
      description:
        'IEEE Computer Society Broadening Participation in Computing (BPC) 2026 Grant project establishing a solar-powered digital learning facility for 50+ minority youth in Khagrachari aligned with Three-Zero sustainability.',
      highlights:
        '• Officially approved under IEEE CS BPC 2026 Projects.\n• Tranche 1 funding (৳180,000) ring-fenced in Treasurer Ledger.\n• Supported by VC Prof. S M Nasrul Quadir, Registrar, Counsellor & Advisor.',
      created_at: '2026-11-26T16:00:00+06:00',
      updated_at: '2026-12-01T14:00:00+06:00',
    },
    {
      id: 'ev-3',
      title: 'Grow as a Leader with IEEE',
      category: 'seminar',
      status: 'completed',
      start_date: '2026-10-12',
      end_date: '2026-10-12',
      event_time: '8:30 PM',
      venue: 'Online (Zoom & YouTube Live)',
      speakers: 'IEEE Bangladesh Section & PU SB Leaders',
      ieee_attendees: '32',
      non_ieee_attendees: '45',
      microsite_url: 'https://youtube.com/@IEEECSPremierUniversitySBC',
      form_url: '',
      description:
        'Interactive IEEE leadership webinar focused on student volunteering, technical chapter growth, and global IEEE Computer Society benefits.',
      highlights: '• Full session recording published on official YouTube channel.',
      created_at: '2026-10-10T10:00:00+06:00',
      updated_at: '2026-10-13T12:00:00+06:00',
    },
  ],

  meetings: [
    {
      id: 'mtg-1',
      title: 'Core Sync — AI/ML Bootcamp Launch & BPC Khagrachari Milestones',
      meeting_date: '2026-12-04T23:00:00+06:00',
      mode: 'google_meet',
      meet_link: 'https://meet.google.com/pus-bcs-2026',
      location: 'Google Meet (Online)',
      attendees: ['Sayeed Ibne Saif (Chair)', 'Mahfuz Hossen Sami (Treasurer)', 'Tanvir Ahmed', 'Kingshuk Dhar (Advisor)'],
      agenda: [
        'Finalize AI/ML Bootcamp Session 1 online runbook',
        'Review updated bKash/Nagad collection and printing quotation',
        'Draft official permission letter for Academic Building #4 Lab 2',
        'Plan Khagrachari BPC 2026 solar lab procurement timeline',
      ],
      minutes_body:
        '1. Session 1 (Python for Data Science) will be held online via Google Meet at 8:00 PM. Attendance will be recorded for IEEE vTools reporting.\n\n2. Treasurer presented the updated bootcamp ledger: ৳10,800 collected so far against ৳4,200 confirmed certificate & standee printing cost.\n\n3. Official lab booking request for Academic Building #4 (CSE Lab 2) will be printed on the IEEE CS PUSBC Official Pad and submitted to the Registrar Office.\n\n4. For the IEEE CS BPC 2026 Khagrachari Grant, three solar vendor quotations will be collected by 10 December before releasing Tranche 1 funds.',
      decisions: [
        'Lock certificate & standee print order at ৳4,200 with Anderkilla Print Press',
        'Issue formal lab booking letter on Official Pad by Saturday',
        'Publish Financial Summary PDF after Bootcamp Session 1',
      ],
      ref_no: 'IEEE-CS-PUSBC/2026/MoM-012',
      created_at: '2026-12-04T14:00:00+06:00',
      updated_at: '2026-12-04T18:30:00+06:00',
    },
    {
      id: 'mtg-2',
      title: 'BPC 2026 Grant Approval Debrief & Three-Zero Planning',
      meeting_date: '2026-11-26T21:00:00+06:00',
      mode: 'hybrid',
      meet_link: 'https://meet.google.com/bpc-khag-2026',
      location: 'Academic Building #4, Room 402',
      attendees: ['Sayeed Ibne Saif', 'Mahfuz Hossen Sami', 'Mohammed Saifuddin Munna (Counsellor)', 'Kingshuk Dhar (Advisor)'],
      agenda: [
        'Acknowledge IEEE CS BPC 2026 official grant approval',
        'Ring-fence ৳180,000 Tranche 1 funds in separate ledger tag',
        'Prepare public announcement credits for VC, Registrar & Advisor',
      ],
      minutes_body:
        'The chapter formally celebrated the approval of the IEEE Computer Society Broadening Participation in Computing (BPC) 2026 project "Empowering Khagrachari Youth". All project expenses will be tracked strictly under the "BPC 2026 Khagrachari" event tag in the Treasurer Ledger.',
      decisions: [
        'Maintain dedicated receipt archive for every BPC purchase',
        'Submit progress report to IEEE CS BPC committee every 60 days',
      ],
      ref_no: 'IEEE-CS-PUSBC/2026/MoM-011',
      created_at: '2026-11-26T22:00:00+06:00',
      updated_at: '2026-11-26T22:45:00+06:00',
    },
  ],

  mails: [
    {
      id: 'mail-1',
      kind: 'template',
      category: 'permission',
      title: 'Lab / Venue Booking Permission Letter (Registrar / Dept Chair)',
      recipient_hint: 'Registrar or Department Chairman, Premier University',
      subject: 'Request for Permission to Use {{venue}} for {{event_name}} on {{event_date}}',
      body: `Respected {{recipient_name}},

Assalamu Alaikum. On behalf of the IEEE Computer Society Premier University Student Branch Chapter (IEEE CS PUSBC), we are pleased to inform you that we are organizing "{{event_name}}" to strengthen hands-on technical and research skills among Premier University engineering students.

To conduct the session smoothly, we kindly request your permission to use {{venue}} on {{event_date}} from {{event_time}}, along with projector and power access.

Expected Participants: {{participant_count}} students.

We assure you that our organizing volunteers will maintain full discipline and take complete responsibility for the laboratory equipment. We would be deeply grateful for your kind approval and continued support.

Warm regards,
Sayeed Ibne Saif
Chairperson
IEEE Computer Society Premier University Student Branch Chapter
Phone: +880-1644-238788 | Email: ieeecspusbc@gmail.com`,
      variables: ['recipient_name', 'event_name', 'venue', 'event_date', 'event_time', 'participant_count'],
      analysis_notes: 'Formal Academic / Institutional · Reusable for Academic Building #4 lab & seminar room approvals.',
      created_at: '2026-11-20T12:00:00+06:00',
      updated_at: '2026-11-20T12:00:00+06:00',
    },
    {
      id: 'mail-2',
      kind: 'template',
      category: 'invitation',
      title: 'Guest Speaker / Faculty Endorsement Invitation',
      recipient_hint: 'Faculty Member, Industry Speaker, or Senior IEEE Member',
      subject: 'Invitation as {{guest_role}} — {{event_name}} | IEEE CS PUSBC',
      body: `Dear {{recipient_name}},

Greetings from the IEEE Computer Society Premier University Student Branch Chapter!

We are organizing "{{event_name}}" on {{event_date}} at {{event_time}} ({{venue}}) to help students gain practical exposure in {{topic_area}}. Given your inspiring work and leadership, we would be truly honored to invite you as our {{guest_role}}.

Your insights will add tremendous value to our participants. Please let us know your convenience at your earliest availability so we can share the session outline and promotional materials.

Best regards,
Sayeed Ibne Saif
Chairperson, IEEE CS PUSBC
Premier University, Chattogram`,
      variables: ['recipient_name', 'guest_role', 'event_name', 'event_date', 'event_time', 'venue', 'topic_area'],
      analysis_notes: 'Professional & Polite · High acceptance rate for webinars, bootcamps, and Registrar/Advisor video messages.',
      created_at: '2026-11-18T15:00:00+06:00',
      updated_at: '2026-11-18T15:00:00+06:00',
    },
    {
      id: 'mail-3',
      kind: 'previous_mail',
      category: 'ieee_official',
      title: 'Sent: IEEE CS BPC 2026 Grant Thank You & Kickoff Note',
      recipient_hint: 'VC, Registrar, Counsellor & Advisor',
      subject: 'IEEE CS BPC 2026 Grant Approval — Empowering Khagrachari Youth',
      body: `Respected Prof. S M Nasrul Quadir,

We are delighted to share that our chapter proposal "Empowering Khagrachari Youth: Equipping Bangladeshi Youth with Future-Ready Tech Skills" has been officially approved under the IEEE Computer Society BPC 2026 Projects grant on 26 November 2026.

With a Tranche 1 allocation of ৳180,000, we will establish a solar-powered digital learning facility for 50+ minority youth in Khagrachari aligned with Three-Zero sustainability. We remain deeply grateful for your guidance and institutional endorsement.

Sincerely,
Sayeed Ibne Saif
Chairperson, IEEE CS PUSBC`,
      variables: [],
      analysis_notes: 'Saved original mail from 26 Nov 2026 — click "Analyze & Convert to Template" anytime to reuse.',
      created_at: '2026-11-26T18:00:00+06:00',
      updated_at: '2026-11-26T18:00:00+06:00',
    },
  ],

  reports: [
    {
      id: 'rep-1',
      doc_type: 'event_report',
      ref_no: '',
      doc_date: '2026-12-04',
      title: 'AI/ML Bootcamp 2026 — Phase 1 Launch & Readiness Report',
      recipient_block: 'To,\nThe Counsellor & Advisor\nIEEE Computer Society Premier University Student Branch Chapter',
      subject_line: 'Progress & Readiness Report for AI/ML Bootcamp 2026',
      body: `1. Executive Summary
The IEEE Computer Society Premier University Student Branch Chapter (IEEE CS PUSBC) has successfully completed candidate selection and onboarding for the flagship "AI/ML Bootcamp 2026" — an 8-session hands-on research program (3 Online + 5 In-Person) designed for Premier University engineering students.

2. Key Highlights
• Dedicated bootcamp microsite deployed at aimlbootcamp2026.vercel.app with full curriculum covering Python, Data Analysis, Supervised ML, Model Evaluation, and Streamlit/GitHub deployment.
• Official endorsement message recorded with University Registrar Mohammad Iftekhar Monir (900+ organic views on Facebook Reels).
• 40 shortlisted participants confirmed and onboarded into the cohort roster.

3. Next Immediate Milestones
• Session 1 (Orientation & Python Foundations) scheduled via Google Meet.
• In-person lab sessions confirmed for Academic Building #4 (CSE Lab 2).
• Final IEEE vTools event report and participant certificates to be issued upon completion of capstone projects.`,
      meta: {
        venue: 'Academic Building #4, Premier University & Google Meet',
        event_date: '04 Dec – 26 Dec 2026',
        ieee_attendees: '18',
        non_ieee_attendees: '22',
        event_tag: 'AI/ML Bootcamp 2026',
      },
      signatory_name: 'Sayeed Ibne Saif',
      signatory_title: 'Chairperson, IEEE CS PUSBC',
      created_at: '2026-12-04T12:00:00+06:00',
      updated_at: '2026-12-04T12:00:00+06:00',
    },
  ],

  transactions: [
    {
      id: 'tx-1',
      tx_type: 'income',
      tx_date: '2026-11-26',
      title: 'IEEE CS BPC 2026 Grant Allocation (Tranche 1)',
      event_tag: 'BPC 2026 Khagrachari',
      category: 'Grant',
      amount_bdt: 180000,
      payment_method: 'bank',
      trx_id: 'IEEE-BPC-2026-T1',
      notes: 'Ring-fenced strictly for Khagrachari solar digital lab equipment & training.',
      receipt_url: '',
      updated_by: 'Mahfuz Hossen Sami (Treasurer)',
      created_at: '2026-11-26T16:00:00+06:00',
      updated_at: '2026-11-26T16:00:00+06:00',
    },
    {
      id: 'tx-2',
      tx_type: 'income',
      tx_date: '2026-11-30',
      title: 'AI/ML Bootcamp 2026 Registration Fees (36 Paid × ৳300)',
      event_tag: 'AI/ML Bootcamp 2026',
      category: 'Registration',
      amount_bdt: 10800,
      payment_method: 'bkash',
      trx_id: 'BKX-BATCH-36',
      notes: 'Verified via bKash & Nagad merchant sheet. 4 seats remaining to verify.',
      receipt_url: '',
      updated_by: 'Mahfuz Hossen Sami (Treasurer)',
      created_at: '2026-11-30T19:00:00+06:00',
      updated_at: '2026-11-30T19:00:00+06:00',
    },
    {
      id: 'tx-3',
      tx_type: 'expense',
      tx_date: '2026-12-01',
      title: 'Certificates, Participant Badges & Standee Banner Printing',
      event_tag: 'AI/ML Bootcamp 2026',
      category: 'Printing',
      amount_bdt: 4200,
      payment_method: 'cash',
      trx_id: 'INV-AK-884',
      notes: 'Anderkilla Print Press advance + final print order confirmed by Chair.',
      receipt_url: '',
      updated_by: 'Mahfuz Hossen Sami (Treasurer)',
      created_at: '2026-12-01T14:20:00+06:00',
      updated_at: '2026-12-01T14:20:00+06:00',
    },
    {
      id: 'tx-4',
      tx_type: 'expense',
      tx_date: '2026-12-03',
      title: 'Refreshments & Water Cases (Session 3 In-Person Prep)',
      event_tag: 'AI/ML Bootcamp 2026',
      category: 'Refreshments',
      amount_bdt: 1450,
      payment_method: 'nagad',
      trx_id: 'NGD774129',
      notes: 'Paid deposit to Hazari Lane caterer for Lab 2 refreshments.',
      receipt_url: '',
      updated_by: 'Mahfuz Hossen Sami (Treasurer)',
      created_at: '2026-12-03T15:10:00+06:00',
      updated_at: '2026-12-03T15:10:00+06:00',
    },
  ],
};
