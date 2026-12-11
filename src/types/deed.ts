export type PillarId = 'roots' | 'trunk' | 'leaves' | 'blossoms';

export type DeedCategory = 'Kindness' | 'Charity' | 'Family' | 'Community' | 'Worship';

export type DeedImpact = 'small' | 'medium' | 'big';

export type TreeSpeciesId = 'olive' | 'fig' | 'pomegranate' | 'cedar';

export type SkyMode = 'fajr' | 'sunlit' | 'asr' | 'isha';

export type AppView = 'sanctuary' | 'grove' | 'journal' | 'reminders';

export interface TreeSpecies {
  id: TreeSpeciesId;
  name: string;
  arabicName: string;
  latinName: string;
  virtue: string;
  description: string;
  leafPalette: [string, string, string];
  blossomColor: string;
  fruitColor: string;
  fruitHighlight: string;
  barkColor: string;
  barkDark: string;
}

export interface DeedTemplate {
  id: string;
  pillar: PillarId;
  category: DeedCategory;
  impact: DeedImpact;
  title: string;
  subtitle: string;
  effort: 'gentle' | 'steady' | 'deep';
  growthPoints: number;
  tag?: string;
  defaultSecret?: boolean;
}

export interface DeedEntry {
  id: string;
  pillar: PillarId;
  category: DeedCategory;
  impact: DeedImpact;
  isSecret?: boolean;
  title: string;
  note?: string;
  timestamp: string;
  growthPoints: number;
  campaignId?: string;
  campaignTitle?: string;
  ayahRef?: string;
}

export interface DewdropWisdom {
  id: string;
  quote: string;
  source: string;
  reflection: string;
  secretOnly?: boolean;
  categoryHint?: DeedCategory;
}

export interface AyahReflection {
  id: string;
  surahRef: string;
  arabic: string;
  translation: string;
  theme: string;
  prompt: string;
  actionTitle: string;
  actionPillar: PillarId;
  actionSubtitle: string;
}

export interface LaunchGoodCampaign {
  id: string;
  title: string;
  description: string;
  cta: string;
  category: string;
  imageLandscape: string;
  imageSquare: string;
  impressionUrl?: string;
  clickUrl: string;
  isLiveApi?: boolean;
  zakatEligible?: boolean;
}

export interface GroveCompanion {
  id: string;
  userId?: string;
  handle?: string;
  name: string;
  relation: string;
  dedication?: string;
  species: TreeSpeciesId;
  stage: number;
  streakDays: number;
  loggedToday: boolean;
  latestDeedText?: string;
  latestDeedSecret?: boolean;
  niyyah: string;
  deedCount: number;
  wateredByFriends: number;
  lastWateredByMe?: string;
  location: string;
  isLiveMember?: boolean;
}

export interface CircleInfo {
  name: string;
  inviteCode: string; // e.g., TREE-786
  goalTarget?: number;
  goalTitle?: string;
  createdAt: string;
}

export interface PublicDuaItem {
  id: string;
  senderName: string;
  message: string;
  isSecret: boolean;
  createdAt: string;
}

export interface PublicSeedProfile {
  handle: string;
  keeperName: string;
  dedication: string;
  species: TreeSpeciesId;
  stage: number;
  istiqamahDays: number;
  totalDeeds: number;
  totalPoints: number;
  dailyNiyyah: string;
  wateredCount: number;
  recentDuas: PublicDuaItem[];
}

export interface DailyMicroDeed {
  id: string;
  window: 'morning' | 'midday' | 'evening' | 'any';
  title: string;
  prompt: string;
  category: DeedCategory;
  pillar: PillarId;
  isSecret?: boolean;
  growthPoints: number;
}

export interface ReminderItem {
  id: string;
  label: string;
  time: string; // HH:MM (24h)
  prompt: string;
  enabled: boolean;
  rhythmHint: string;
}

export interface TreeStage {
  level: number;
  name: string;
  arabicTitle: string;
  minPoints: number;
  poeticNote: string;
}

export interface ActiveRitualBurst {
  id: string;
  pillar: PillarId;
  label: string;
  isSecret?: boolean;
  impact?: DeedImpact;
  timestamp: number;
}

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type AdhkarPeriod = 'morning' | 'evening' | 'after_solat';

export interface PrayerTimingsMap {
  Fajr: string;    // HH:MM 24h
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerLocation {
  city: string;
  country: string;
  lat?: number;
  lng?: number;
  source: 'gps' | 'city' | 'estimated';
}

export interface HijriDateParts {
  day: number;
  month: number; // 1..12
  year: number;
  daysInMonth: number;
}

export interface PrayerSchedule {
  location: PrayerLocation;
  timings: PrayerTimingsMap;
  hijriDate?: string;
  hijri?: HijriDateParts;
  fetchedDate: string; // YYYY-MM-DD
  isLiveApi: boolean;
}

export interface AdhkarItem {
  id: string;
  period: AdhkarPeriod;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  targetCount: number;
  virtue: string;
}

export interface DailyWorshipLog {
  dateKey: string; // YYYY-MM-DD
  wokeUpThanked?: boolean;
  sleptThanked?: boolean;
  confirmedPrayers: PrayerName[];
  adhkarCounts: Record<string, number>;
  completedAdhkarPeriods: AdhkarPeriod[];
}

export interface DeedTreeState {
  hasOnboarded: boolean;
  keeperName: string;
  dedication: string;
  species: TreeSpeciesId;
  dailyNiyyah: string;
  skyMode: SkyMode;
  autoSyncSkyToSolat: boolean;
  soundEnabled: boolean;
  graceDaysAvailable: number;
  istiqamahDays: number;
  dewdropsCollected: number;
  externalWaterCount: number;
  deeds: DeedEntry[];
  reflectedAyahIds: string[];
  ayahNotes: Record<string, string>;
  dhikrTotalToday: number;
  prayerLocation: PrayerLocation;
  dailyWorship: DailyWorshipLog;
  circle: CircleInfo;
  companions: GroveCompanion[];
  reminders: ReminderItem[];
  supportedCampaignIds: string[];
}
