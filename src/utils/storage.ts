import {
  INITIAL_CIRCLE,
  INITIAL_COMPANIONS,
  INITIAL_REMINDERS,
} from '../data/botanicalData';
import type { DeedTreeState, SkyMode } from '../types/deed';
import { getTodayDateKey, inferDefaultLocation } from './prayerTimes';

const STORAGE_KEY = 'deedtree_sanctuary_v5';

export function detectDefaultSkyMode(): SkyMode {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 8) return 'fajr';
  if (hour >= 8 && hour < 15) return 'sunlit';
  if (hour >= 15 && hour < 19) return 'asr';
  return 'isha';
}

export function createDefaultState(): DeedTreeState {
  const today = getTodayDateKey();
  return {
    hasOnboarded: false,
    keeperName: 'Traveler',
    dedication: 'In honor of my parents & loved ones',
    species: 'olive',
    dailyNiyyah: 'To plant one sincere act of mercy and steadiness each day.',
    skyMode: 'isha',
    autoSyncSkyToSolat: false,
    soundEnabled: true,
    graceDaysAvailable: 1,
    istiqamahDays: 1,
    dewdropsCollected: 0,
    externalWaterCount: 0,
    deeds: [],
    reflectedAyahIds: [],
    ayahNotes: {},
    dhikrTotalToday: 0,
    prayerLocation: inferDefaultLocation(),
    dailyWorship: {
      dateKey: today,
      wokeUpThanked: false,
      sleptThanked: false,
      confirmedPrayers: [],
      adhkarCounts: {},
      completedAdhkarPeriods: [],
    },
    circle: INITIAL_CIRCLE,
    companions: INITIAL_COMPANIONS,
    reminders: INITIAL_REMINDERS,
    supportedCampaignIds: [],
  };
}

export function loadState(): DeedTreeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<DeedTreeState>;
    const defaults = createDefaultState();
    const today = getTodayDateKey();
    const hydratedWorship =
      parsed.dailyWorship && parsed.dailyWorship.dateKey === today
        ? {
            dateKey: today,
            wokeUpThanked: Boolean(parsed.dailyWorship.wokeUpThanked),
            sleptThanked: Boolean(parsed.dailyWorship.sleptThanked),
            confirmedPrayers: Array.isArray(parsed.dailyWorship.confirmedPrayers)
              ? parsed.dailyWorship.confirmedPrayers
              : [],
            adhkarCounts: parsed.dailyWorship.adhkarCounts || {},
            completedAdhkarPeriods: Array.isArray(
              parsed.dailyWorship.completedAdhkarPeriods
            )
              ? parsed.dailyWorship.completedAdhkarPeriods
              : [],
          }
        : defaults.dailyWorship;

    return {
      ...defaults,
      ...parsed,
      dedication:
        typeof parsed.dedication === 'string'
          ? parsed.dedication
          : defaults.dedication,
      externalWaterCount:
        typeof parsed.externalWaterCount === 'number'
          ? parsed.externalWaterCount
          : defaults.externalWaterCount,
      autoSyncSkyToSolat: Boolean(parsed.autoSyncSkyToSolat),
      prayerLocation: parsed.prayerLocation || defaults.prayerLocation,
      dailyWorship: hydratedWorship,
      dewdropsCollected:
        typeof parsed.dewdropsCollected === 'number'
          ? parsed.dewdropsCollected
          : defaults.dewdropsCollected,
      deeds: Array.isArray(parsed.deeds)
        ? parsed.deeds.map((d) => ({
            ...d,
            category: d.category || 'Kindness',
            impact: d.impact || 'medium',
          }))
        : defaults.deeds,
      circle: parsed.circle || defaults.circle,
      companions: Array.isArray(parsed.companions)
        ? parsed.companions.map((c) => ({
            ...c,
            streakDays: c.streakDays ?? 7,
            loggedToday: c.loggedToday ?? true,
            wateredByFriends:
              typeof c.wateredByFriends === 'number' ? c.wateredByFriends : 5,
          }))
        : defaults.companions,
      reminders: Array.isArray(parsed.reminders)
        ? parsed.reminders
        : defaults.reminders,
      reflectedAyahIds: Array.isArray(parsed.reflectedAyahIds)
        ? parsed.reflectedAyahIds
        : defaults.reflectedAyahIds,
      supportedCampaignIds: Array.isArray(parsed.supportedCampaignIds)
        ? parsed.supportedCampaignIds
        : defaults.supportedCampaignIds,
      ayahNotes: parsed.ayahNotes || {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: DeedTreeState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function resetState(): DeedTreeState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createDefaultState();
}
