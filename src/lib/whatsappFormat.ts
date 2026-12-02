import type { CreativeAsset, Directive, Meeting } from '../types';
import { formatHashtags } from './hashtags';

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-BD', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatBdt(amount: number): string {
  return `৳${new Intl.NumberFormat('en-BD').format(Math.round(amount))}`;
}

export function buildMeetingWhatsAppText(meeting: Meeting, authorName: string): string {
  const lines = [
    `📢 *IEEE CS PUSBC — Meeting Notice*`,
    ``,
    `📌 *Topic:* ${meeting.title}`,
    `🗓️ *Time:* ${formatDateTime(meeting.scheduled_at)}`,
    meeting.mode === 'google_meet'
      ? `💻 *Mode:* Online (Google Meet)`
      : meeting.mode === 'hybrid'
        ? `🔀 *Mode:* Hybrid (${meeting.location || 'Academic Building #4'} + Meet)`
        : `📍 *Venue:* ${meeting.location || 'Academic Building #4, Premier University'}`,
  ];
  if (meeting.meet_link) {
    lines.push(`🔗 *Google Meet Link:* ${meeting.meet_link}`);
  }
  if (meeting.agenda.length > 0) {
    lines.push(``, `📋 *Agenda:*`);
    meeting.agenda.forEach((item, idx) => lines.push(`${idx + 1}. ${item}`));
  }
  lines.push(
    ``,
    `✅ Please confirm your attendance on the *IEEE CS PUSBC Ops Hub*.`,
    `— *${authorName}*`
  );
  return lines.join('\n');
}

export function buildDirectiveWhatsAppText(directive: Directive, authorName: string): string {
  const badge =
    directive.priority === 'critical'
      ? '🚨 URGENT ORDER'
      : directive.priority === 'urgent'
        ? '⚡ IMPORTANT NOTICE'
        : '📣 CHAPTER UPDATE';
  return [
    `${badge} | *IEEE CS PUSBC*`,
    ``,
    `*${directive.title}*`,
    directive.body,
    ``,
    `👉 Please acknowledge in the Ops Hub.`,
    `— *${authorName}*`,
  ].join('\n');
}

export function buildSocialCaptionText(asset: CreativeAsset): string {
  const tags = formatHashtags(asset.hashtags);
  return `${asset.caption.trim()}\n\n${tags}`.trim();
}
