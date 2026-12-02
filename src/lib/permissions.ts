import type { ChapterRole } from '../types';

export const ROLE_META: Record<
  ChapterRole,
  { label: string; short: string; color: string; bg: string; description: string }
> = {
  chairperson: {
    label: 'Chairperson',
    short: 'Chair',
    color: 'text-amber-800',
    bg: 'bg-amber-100 border-amber-300',
    description: 'Leads chapter vision, posts directives, approves budgets, designs & members.',
  },
  vice_chair: {
    label: 'Vice Chair',
    short: 'Vice Chair',
    color: 'text-orange-800',
    bg: 'bg-orange-100 border-orange-300',
    description: 'Oversees events, cross-team execution, and backup executive approvals.',
  },
  general_secretary: {
    label: 'General Secretary',
    short: 'Gen. Sec.',
    color: 'text-blue-800',
    bg: 'bg-blue-100 border-blue-300',
    description: 'Manages meetings, RSVPs, Minutes of Meeting (MoM), docs & IEEE vTools.',
  },
  treasurer: {
    label: 'Treasurer',
    short: 'Treasurer',
    color: 'text-emerald-800',
    bg: 'bg-emerald-100 border-emerald-300',
    description: 'Manages event budgets, costings, registration pricing, receipts & audits.',
  },
  graphics_designer: {
    label: 'Graphics Designer',
    short: 'Graphics',
    color: 'text-purple-800',
    bg: 'bg-purple-100 border-purple-300',
    description: 'Creates posters, carousels & banners following IEEE CS PUSBC branding.',
  },
  social_media: {
    label: 'Social Media',
    short: 'Social Media',
    color: 'text-pink-800',
    bg: 'bg-pink-100 border-pink-300',
    description: 'Downloads approved assets, standardizes hashtags & publishes across socials.',
  },
  public_relations: {
    label: 'Public Relations',
    short: 'PR',
    color: 'text-cyan-800',
    bg: 'bg-cyan-100 border-cyan-300',
    description: 'Coordinates speakers, guests, faculty endorsements & campus promotions.',
  },
  advisor: {
    label: 'Faculty Advisor',
    short: 'Advisor',
    color: 'text-slate-800',
    bg: 'bg-slate-200 border-slate-300',
    description: 'Faculty mentor reviewing chapter events, grants, and governance.',
  },
  volunteer: {
    label: 'Volunteer / Member',
    short: 'Volunteer',
    color: 'text-slate-700',
    bg: 'bg-slate-100 border-slate-300',
    description: 'Executes assigned event tasks, attends meetings & reports campus updates.',
  },
};

export const ALL_ROLES = Object.keys(ROLE_META) as ChapterRole[];

export function canPostDirectives(role: ChapterRole) {
  return ['chairperson', 'vice_chair', 'general_secretary'].includes(role);
}

export function canManageMeetings(role: ChapterRole) {
  return ['chairperson', 'vice_chair', 'general_secretary'].includes(role);
}

export function canManageEvents(role: ChapterRole) {
  return ['chairperson', 'vice_chair', 'general_secretary', 'public_relations'].includes(role);
}

export function canVerifyFinance(role: ChapterRole) {
  return ['treasurer', 'chairperson'].includes(role);
}

export function canApproveFinance(role: ChapterRole) {
  return role === 'chairperson';
}

export function canManageRegistrations(role: ChapterRole) {
  return ['chairperson', 'treasurer', 'general_secretary'].includes(role);
}

export function canCreateDesignBrief(role: ChapterRole) {
  return [
    'chairperson',
    'vice_chair',
    'general_secretary',
    'public_relations',
    'graphics_designer',
    'social_media',
  ].includes(role);
}

export function canUploadDesign(role: ChapterRole) {
  return ['graphics_designer', 'chairperson', 'vice_chair'].includes(role);
}

export function canApproveDesign(role: ChapterRole) {
  return ['chairperson', 'vice_chair', 'general_secretary'].includes(role);
}

export function canPublishSocial(role: ChapterRole) {
  return ['social_media', 'chairperson', 'public_relations'].includes(role);
}

export function canManageCommittee(role: ChapterRole) {
  return ['chairperson', 'general_secretary'].includes(role);
}
