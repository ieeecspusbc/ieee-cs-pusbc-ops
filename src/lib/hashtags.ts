export const HASHTAG_PRESETS: Record<string, string[]> = {
  'Core Chapter (Always Include)': ['#IEEECSPUSBC', '#IEEECS', '#PremierUniversity'],
  'AI/ML Bootcamp': ['#AIMLBootcamp2026', '#ArtificialIntelligence', '#MachineLearning', '#IEEECSPUSBC'],
  'BPC / Community Impact': ['#IEEE', '#IEEEComputerSociety', '#BPC', '#YouthEmpowerment', '#IEEECSPUSBC'],
  'Workshop / Seminar': ['#IEEECSPUSBC', '#IEEEPUSB', '#TechWorkshop', '#Chattogram', '#PremierUniversity'],
  'Leadership & Recruitment': ['#IEEECSPUSBC', '#IEEELeadership', '#StudentBranch', '#PremierUniversity'],
};

export function formatHashtags(tags: string[]): string {
  const unique = Array.from(new Set(tags.map((t) => (t.startsWith('#') ? t.trim() : `#${t.trim()}`))));
  return unique.join(' ');
}
