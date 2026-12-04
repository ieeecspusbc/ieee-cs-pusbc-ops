import type { DailyUpdate, Meeting } from '../types';

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-BD', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatBdt(amount: number): string {
  return `৳${new Intl.NumberFormat('en-BD').format(Math.round(amount))}`;
}

export function buildMeetingWhatsAppText(meeting: Meeting): string {
  const lines = [
    `📢 *IEEE CS PUSBC — Meeting Minutes / Notice*`,
    ``,
    `📌 *Topic:* ${meeting.title}`,
    `🗓️ *Time:* ${formatDateTime(meeting.meeting_date)}`,
    meeting.mode === 'google_meet'
      ? `💻 *Mode:* Google Meet`
      : meeting.mode === 'hybrid'
        ? `🔀 *Mode:* Hybrid (${meeting.location})`
        : `📍 *Venue:* ${meeting.location}`,
  ];
  if (meeting.meet_link) lines.push(`🔗 *Link:* ${meeting.meet_link}`);
  if (meeting.attendees.length > 0) {
    lines.push(`👥 *Attendees:* ${meeting.attendees.join(', ')}`);
  }
  if (meeting.decisions.length > 0) {
    lines.push(``, `✅ *Key Decisions:*`);
    meeting.decisions.forEach((d, idx) => lines.push(`${idx + 1}. ${d}`));
  }
  lines.push(``, `— *IEEE Computer Society, Premier University SBC*`);
  return lines.join('\n');
}

export function buildUpdateWhatsAppText(update: DailyUpdate): string {
  return [
    `📌 *IEEE CS PUSBC Update* (${update.tag.toUpperCase()})`,
    `*${update.title}*`,
    update.body ? update.body : '',
    ``,
    `— ${update.author_name}`,
  ]
    .filter(Boolean)
    .join('\n');
}
