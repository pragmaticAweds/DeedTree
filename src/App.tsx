import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BookText,
  CloudSun,
  Moon,
  Plus,
  Sprout,
  Sun,
  Sunrise,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ActionDrawer, type RitualTab } from './components/ActionDrawer';
import { BotanicalPlateModal } from './components/BotanicalPlateModal';
import { CommunityGrove } from './components/CommunityGrove';
import { DeedJournal } from './components/DeedJournal';
import { DeedMemoryPopover } from './components/DeedMemoryPopover';
import { DewdropWisdomToast } from './components/DewdropWisdomToast';
import { LivingDeedTree } from './components/LivingDeedTree';
import { LogDeedModal } from './components/LogDeedModal';
import { OnboardingRitual } from './components/OnboardingRitual';
import { PublicWaterPage } from './components/PublicWaterPage';
import { RemindersView } from './components/RemindersView';
import {
  ADHKAR_COLLECTION,
  PILLAR_META,
  SKY_THEMES,
  TREE_SPECIES,
  TREE_STAGES,
  getStageForPoints,
  pickDewdropWisdom,
} from './data/botanicalData';
import type {
  ActiveRitualBurst,
  AdhkarPeriod,
  AppView,
  DeedCategory,
  DeedEntry,
  DeedImpact,
  DeedTreeState,
  DewdropWisdom,
  GroveCompanion,
  PillarId,
  PrayerLocation,
  PrayerName,
  PrayerSchedule,
  ReminderItem,
  SkyMode,
  TreeSpeciesId,
} from './types/deed';
import {
  buildSolatReminders,
  computeNextPrayer,
  detectBrowserLocation,
  fetchPrayerSchedule,
  formatTime12h,
  getFallbackSchedule,
  getTimeCorrelatedCheckIns,
  getTodayDateKey,
  type TimeCheckInPrompt,
} from './utils/prayerTimes';
import {
  fetchLiveCircle,
  fetchRemoteSanctuary,
  joinLiveCircle,
  loadStoredSession,
  loginWithIdentifier,
  saveStoredSession,
  startGuestSession,
  syncRemoteSanctuary,
  waterLiveCircleMember,
  type AuthSession,
} from './utils/apiClient';
import {
  playDeedSound,
  playDewdropSound,
  playRainDuaSound,
  playTasbihClick,
} from './utils/soundEngine';
import { createDefaultState, loadState, resetState, saveState } from './utils/storage';

const SKY_OPTIONS: { id: SkyMode; icon: React.ReactNode; label: string }[] = [
  { id: 'isha', icon: <Moon className="w-3.5 h-3.5" />, label: 'Night' },
  { id: 'fajr', icon: <Sunrise className="w-3.5 h-3.5" />, label: 'Fajr' },
  { id: 'sunlit', icon: <Sun className="w-3.5 h-3.5" />, label: 'Day' },
  { id: 'asr', icon: <CloudSun className="w-3.5 h-3.5" />, label: 'Asr' },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

function getInitialWaterHandle(): string | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/^\/water\/([^/]+)/i);
  if (pathMatch?.[1]) return decodeURIComponent(pathMatch[1]);
  const params = new URLSearchParams(window.location.search);
  const q = params.get('water');
  return q ? q.trim() : null;
}

export default function App() {
  const [publicWaterHandle, setPublicWaterHandle] = useState<string | null>(() =>
    getInitialWaterHandle()
  );
  const [state, setState] = useState<DeedTreeState>(() => {
    const loaded = loadState();
    return { ...loaded, skyMode: loaded.skyMode || 'isha' };
  });
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession());
  const [authLoading, setAuthLoading] = useState(false);
  const [view, setView] = useState<AppView>('sanctuary');
  const [chapterDir, setChapterDir] = useState<1 | -1>(1);
  const [ritualSheetTab, setRitualSheetTab] = useState<RitualTab | null>(null);
  const [pillarFilter, setPillarFilter] = useState<PillarId | 'all'>('all');
  const [selectedDeed, setSelectedDeed] = useState<DeedEntry | null>(null);
  const [activeBurst, setActiveBurst] = useState<ActiveRitualBurst | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [logModalCategory, setLogModalCategory] = useState<DeedCategory | null>(null);
  const [pendingDewdrop, setPendingDewdrop] = useState<{
    deed: DeedEntry;
    wisdom: DewdropWisdom;
  } | null>(null);
  const [liveReminderBanner, setLiveReminderBanner] = useState<{
    id: string;
    label: string;
    prompt: string;
    time: string;
  } | null>(null);
  const [previewStage, setPreviewStage] = useState<number | null>(null);
  const [editingNiyyah, setEditingNiyyah] = useState(false);
  const [niyyahDraft, setNiyyahDraft] = useState(state.dailyNiyyah);
  const [prayerSchedule, setPrayerSchedule] = useState<PrayerSchedule>(() =>
    getFallbackSchedule(state.prayerLocation)
  );
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [dismissedCheckInIds, setDismissedCheckInIds] = useState<string[]>([]);
  const [liveCircleMembers, setLiveCircleMembers] = useState<GroveCompanion[]>([]);
  const [syncingCircle, setSyncingCircle] = useState(false);

  const lastFiredMinuteRef = useRef<string>('');

  // Fetch real local Solat times whenever location changes
  useEffect(() => {
    let active = true;
    setPrayerSchedule(getFallbackSchedule(state.prayerLocation));
    fetchPrayerSchedule(state.prayerLocation).then((sched) => {
      if (active) setPrayerSchedule(sched);
    });
    return () => {
      active = false;
    };
  }, [
    state.prayerLocation.city,
    state.prayerLocation.country,
    state.prayerLocation.lat,
    state.prayerLocation.lng,
    state.prayerLocation.source,
  ]);

  // Live 30s clock for Solat countdown & daily worship date rollover
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowTick(Date.now());
      const today = getTodayDateKey();
      setState((prev) =>
        prev.dailyWorship.dateKey === today
          ? prev
          : {
              ...prev,
              dailyWorship: {
                dateKey: today,
                confirmedPrayers: [],
                adhkarCounts: {},
                completedAdhkarPeriods: [],
              },
            }
      );
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const nextPrayer = useMemo(
    () => computeNextPrayer(prayerSchedule.timings, new Date(nowTick)),
    [prayerSchedule.timings, nowTick]
  );

  // Optional auto-sync of Sanctuary Sky Atmosphere to live Solat window
  useEffect(() => {
    if (!state.autoSyncSkyToSolat) return;
    if (state.skyMode !== nextPrayer.activeSkyMode) {
      setState((prev) => ({ ...prev, skyMode: nextPrayer.activeSkyMode }));
    }
  }, [state.autoSyncSkyToSolat, nextPrayer.activeSkyMode, state.skyMode]);

  // Hydrate persisted sanctuary + incoming public Duas from DB on startup if session exists
  useEffect(() => {
    if (!session || session.driver === 'local') return;
    let active = true;
    fetchRemoteSanctuary(session).then((remote) => {
      if (!active || !remote) return;
      const defaults = createDefaultState();
      setState((prev) => ({
        ...defaults,
        ...prev,
        ...(remote.state || {}),
        externalWaterCount: remote.wateredCount,
        hasOnboarded: true,
      }));
    });
    return () => {
      active = false;
    };
  }, [session?.id]);

  // Real Multi-User Circle Sync whenever opening Forest or switching Circle code
  const refreshLiveCircle = async (codeOverride?: string) => {
    const code = codeOverride || state.circle.inviteCode;
    setSyncingCircle(true);
    try {
      const data = await fetchLiveCircle(code);
      if (data) {
        setLiveCircleMembers(data.members);
        setState((prev) => ({
          ...prev,
          circle: {
            ...prev.circle,
            name: data.circle.name || prev.circle.name,
            goalTarget: data.circle.goalTarget || prev.circle.goalTarget || 150,
            goalTitle: data.circle.goalTitle || prev.circle.goalTitle,
          },
        }));
      }
    } finally {
      setSyncingCircle(false);
    }
  };

  useEffect(() => {
    if (view === 'grove') {
      void refreshLiveCircle();
    }
  }, [view, state.circle.inviteCode]);

  // Persist locally + debounced DB sync
  useEffect(() => {
    saveState(state);
    if (!session || !state.hasOnboarded) return;
    const timer = window.setTimeout(() => {
      void syncRemoteSanctuary(session, state);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [state, session]);

  const fireLiveNotification = async (
    reminder: ReminderItem
  ): Promise<'native' | 'in-app'> => {
    playDewdropSound(state.soundEnabled);
    setLiveReminderBanner({
      id: `${Date.now()}`,
      label: reminder.label,
      prompt: reminder.prompt,
      time: reminder.time,
    });

    let mode: 'native' | 'in-app' = 'in-app';
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') {
          perm = await Notification.requestPermission();
        }
        if (perm === 'granted') {
          new Notification(`DeedTree · ${reminder.label}`, {
            body: reminder.prompt,
          });
          mode = 'native';
        }
      } catch {
        // Fallback cleanly to in-app banner
      }
    }
    return mode;
  };

  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const key = `${now.toDateString()}-${hh}:${mm}`;
      if (lastFiredMinuteRef.current === key) return;

      const match = state.reminders.find((r) => r.enabled && r.time === `${hh}:${mm}`);
      if (match) {
        lastFiredMinuteRef.current = key;
        void fireLiveNotification(match);
      }
    };

    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [state.reminders, state.soundEnabled]);

  const totalPoints = useMemo(
    () => state.deeds.reduce((sum, d) => sum + d.growthPoints, 0),
    [state.deeds]
  );

  const { current: actualStage, next: nextStage } = useMemo(
    () => getStageForPoints(totalPoints),
    [totalPoints]
  );

  const displayedStageLevel = previewStage ?? actualStage.level;
  const displayedStage = TREE_STAGES[displayedStageLevel - 1] ?? actualStage;
  const species = TREE_SPECIES.olive;

  // Today's 3 Drops daily completion ritual (Worship · Reflection · Mercy) + Twilight Awakening
  const { todaysDrops, hasPlantedToday } = useMemo(() => {
    const todayStr = new Date().toDateString();
    const todayDeeds = state.deeds.filter(
      (d) => new Date(d.timestamp).toDateString() === todayStr
    );
    const worship =
      todayDeeds.some((d) => d.pillar === 'trunk' || d.category === 'Worship');
    const reflection = todayDeeds.some(
      (d) => d.pillar === 'leaves' || d.category === 'Community' || Boolean(d.ayahRef)
    );
    const mercy = todayDeeds.some(
      (d) =>
        d.pillar === 'roots' ||
        d.pillar === 'blossoms' ||
        d.category === 'Charity' ||
        d.category === 'Kindness' ||
        d.category === 'Family'
    );
    const completedCount = [worship, reflection, mercy].filter(Boolean).length;
    return {
      todaysDrops: { worship, reflection, mercy, completedCount },
      hasPlantedToday: todayDeeds.length > 0,
    };
  }, [state.deeds]);

  const timeCheckIns = useMemo(
    () =>
      getTimeCorrelatedCheckIns(
        prayerSchedule.timings,
        state.dailyWorship,
        new Date(nowTick)
      ).filter((item) => !dismissedCheckInIds.includes(item.id)),
    [prayerSchedule.timings, state.dailyWorship, nowTick, dismissedCheckInIds]
  );

  const activeCheckIn: TimeCheckInPrompt | null = timeCheckIns[0] ?? null;

  const mergedCompanions = useMemo(() => {
    const remoteOthers = liveCircleMembers.filter(
      (m) => m.userId !== session?.id
    );
    return [...remoteOthers, ...state.companions];
  }, [liveCircleMembers, state.companions, session?.id]);

  const triggerBurst = (
    pillar: PillarId,
    label: string,
    isSecret?: boolean,
    impact?: DeedImpact
  ) => {
    const burst: ActiveRitualBurst = {
      id: `${Date.now()}-${Math.random()}`,
      pillar,
      label,
      isSecret,
      impact,
      timestamp: Date.now(),
    };
    setActiveBurst(burst);
    window.setTimeout(() => {
      setActiveBurst((curr) => (curr?.id === burst.id ? null : curr));
    }, 2200);
  };

  const handlePlantDeed = (payload: {
    pillar: PillarId;
    category: DeedCategory;
    impact: DeedImpact;
    isSecret?: boolean;
    title: string;
    note?: string;
    growthPoints: number;
    campaignId?: string;
    campaignTitle?: string;
    ayahRef?: string;
  }) => {
    const newEntry: DeedEntry = {
      id: `deed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pillar: payload.pillar,
      category: payload.category,
      impact: payload.impact,
      isSecret: Boolean(payload.isSecret),
      title: payload.title,
      note: payload.note,
      timestamp: new Date().toISOString(),
      growthPoints: payload.growthPoints,
      campaignId: payload.campaignId,
      campaignTitle: payload.campaignTitle,
      ayahRef: payload.ayahRef,
    };

    setPreviewStage(null);
    setLogModalCategory(null);
    setRitualSheetTab(null);
    setView('sanctuary');

    setState((prev) => ({
      ...prev,
      deeds: [newEntry, ...prev.deeds],
      supportedCampaignIds: payload.campaignId
        ? Array.from(new Set([...prev.supportedCampaignIds, payload.campaignId]))
        : prev.supportedCampaignIds,
    }));

    playDeedSound(payload.pillar, state.soundEnabled);
    triggerBurst(
      payload.pillar,
      `${payload.isSecret ? 'Sadaqah Sirr Glow' : PILLAR_META[payload.pillar].anatomy} · +${payload.growthPoints} pts`,
      payload.isSecret,
      payload.impact
    );

    setPendingDewdrop({
      deed: newEntry,
      wisdom: pickDewdropWisdom(payload.category, payload.isSecret),
    });
  };

  const handleCollectDewdrop = () => {
    playDewdropSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      dewdropsCollected: prev.dewdropsCollected + 1,
    }));
    setPendingDewdrop(null);
  };

  const handleForgeMercyShield = () => {
    if (state.dewdropsCollected < 3) return;
    playDewdropSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      dewdropsCollected: Math.max(0, prev.dewdropsCollected - 3),
      graceDaysAvailable: prev.graceDaysAvailable + 1,
    }));
  };

  const handleSendWaterDua = (companionId: string) => {
    playRainDuaSound(state.soundEnabled);
    const liveMatch = liveCircleMembers.find((m) => m.id === companionId);
    if (liveMatch?.userId) {
      void waterLiveCircleMember(state.circle.inviteCode, liveMatch.userId).then(
        (res) => {
          if (res) setLiveCircleMembers(res.members);
        }
      );
    }

    setState((prev) => {
      const target =
        liveMatch || prev.companions.find((c) => c.id === companionId);
      const bonusDeed: DeedEntry | null = target
        ? {
            id: `dua-${Date.now()}`,
            pillar: 'blossoms',
            category: 'Kindness',
            impact: 'small',
            isSecret: true,
            title: `Sent water & a secret Dua for ${target.name}`,
            note: 'An unseen kindness shared across the Community Forest.',
            timestamp: new Date().toISOString(),
            growthPoints: 5,
          }
        : null;

      return {
        ...prev,
        companions: prev.companions.map((c) =>
          c.id === companionId
            ? {
                ...c,
                wateredByFriends: c.wateredByFriends + 1,
                lastWateredByMe: new Date().toISOString(),
              }
            : c
        ),
        deeds: bonusDeed ? [bonusDeed, ...prev.deeds] : prev.deeds,
      };
    });
  };

  const handleCreateCircle = (name: string, inviteCode: string) => {
    const nextCircle = {
      name,
      inviteCode,
      goalTarget: 150,
      goalTitle: 'Co-Op Orchard Goal · Fund Clean Water Together',
      createdAt: new Date().toISOString(),
    };
    const nextState = { ...state, circle: nextCircle };
    setState(nextState);
    void joinLiveCircle(session, inviteCode, name, nextState).then((res) => {
      if (res) setLiveCircleMembers(res.members);
    });
  };

  const handleJoinCircle = (code: string) => {
    const circleNames: Record<string, string> = {
      'TREE-786': 'Barakah Orchard Circle',
      'NOOR-313': 'Fajr & Noor Circle',
    };
    const nextCircle = {
      name: circleNames[code] || `Circle ${code}`,
      inviteCode: code,
      goalTarget: 150,
      goalTitle: 'Co-Op Orchard Goal · Fund Clean Water Together',
      createdAt: new Date().toISOString(),
    };
    const nextState = { ...state, circle: nextCircle };
    setState(nextState);
    void joinLiveCircle(session, code, nextCircle.name, nextState).then((res) => {
      if (res) setLiveCircleMembers(res.members);
    });
  };

  const handleAddCompanion = (
    name: string,
    relation: string,
    companionSpecies: TreeSpeciesId
  ) => {
    setState((prev) => ({
      ...prev,
      companions: [
        {
          id: `comp-${Date.now()}`,
          name,
          relation,
          species: companionSpecies,
          stage: 2,
          streakDays: 3,
          loggedToday: true,
          latestDeedSecret: false,
          latestDeedText: 'Planted their first seed in our shared orchard',
          niyyah: 'Growing steadiness, generosity, and mercy together.',
          deedCount: 6,
          wateredByFriends: 1,
          location: 'Your Circle',
        },
        ...prev.companions,
      ],
    }));
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleUpdateReminder = (id: string, patch: Partial<ReminderItem>) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const handleAddReminder = (item: Omit<ReminderItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      reminders: [...prev.reminders, { ...item, id: `rem-${Date.now()}` }],
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const handleDhikrTap = (newTotal: number) => {
    playTasbihClick(newTotal, state.soundEnabled);
    setState((prev) => ({ ...prev, dhikrTotalToday: newTotal }));
  };

  const handleDetectGpsLocation = async () => {
    setLoadingLocation(true);
    try {
      const gpsLoc = await detectBrowserLocation();
      if (gpsLoc) {
        setState((prev) => ({ ...prev, prayerLocation: gpsLoc }));
      }
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSelectPrayerLocation = (loc: PrayerLocation) => {
    setState((prev) => ({ ...prev, prayerLocation: loc }));
  };

  const handleConfirmPrayer = (prayer: PrayerName) => {
    const today = getTodayDateKey();
    const already = state.dailyWorship.confirmedPrayers.includes(prayer);

    if (already) {
      setState((prev) => ({
        ...prev,
        dailyWorship: {
          ...prev.dailyWorship,
          dateKey: today,
          confirmedPrayers: prev.dailyWorship.confirmedPrayers.filter(
            (p) => p !== prayer
          ),
        },
      }));
      return;
    }

    const newDeed: DeedEntry = {
      id: `solat-${prayer}-${Date.now()}`,
      pillar: 'trunk',
      category: 'Worship',
      impact: 'medium',
      isSecret: false,
      title: `Prayed ${prayer} in serenity`,
      note: `Confirmed ${prayer} (${formatTime12h(prayerSchedule.timings[prayer])}) in ${prayerSchedule.location.city}.`,
      timestamp: new Date().toISOString(),
      growthPoints: 10,
    };

    playDeedSound('trunk', state.soundEnabled);
    triggerBurst('trunk', `${prayer} Confirmed · +10 pts`, false, 'medium');

    setState((prev) => ({
      ...prev,
      deeds: [newDeed, ...prev.deeds],
      dailyWorship: {
        ...prev.dailyWorship,
        dateKey: today,
        confirmedPrayers: Array.from(
          new Set([...prev.dailyWorship.confirmedPrayers, prayer])
        ),
      },
    }));
  };

  const handleTapAdhkar = (
    adhkarId: string,
    targetCount: number,
    period: AdhkarPeriod
  ) => {
    const today = getTodayDateKey();
    const current = state.dailyWorship.adhkarCounts[adhkarId] || 0;
    if (current >= targetCount) return;

    const nextCount = current + 1;
    playTasbihClick(nextCount, state.soundEnabled);

    const nextCounts = {
      ...state.dailyWorship.adhkarCounts,
      [adhkarId]: nextCount,
    };

    const periodItems = ADHKAR_COLLECTION.filter((a) => a.period === period);
    const allDone = periodItems.every(
      (item) => (nextCounts[item.id] || 0) >= item.targetCount
    );
    const alreadySealed = state.dailyWorship.completedAdhkarPeriods.includes(period);

    if (allDone && !alreadySealed) {
      const label =
        period === 'morning'
          ? 'Morning Adhkar'
          : period === 'evening'
          ? 'Evening Adhkar'
          : 'After-Solat Adhkar';
      const sealedDeed: DeedEntry = {
        id: `adhkar-${period}-${Date.now()}`,
        pillar: 'leaves',
        category: 'Worship',
        impact: 'medium',
        isSecret: false,
        title: `Completed ${label}`,
        note: `Recited all ${periodItems.length} authentic ${label.toLowerCase()} remembrances.`,
        timestamp: new Date().toISOString(),
        growthPoints: 20,
      };

      playDewdropSound(state.soundEnabled);
      triggerBurst('leaves', `${label} Sealed · +20 pts`, false, 'medium');

      setState((prev) => ({
        ...prev,
        deeds: [sealedDeed, ...prev.deeds],
        dailyWorship: {
          ...prev.dailyWorship,
          dateKey: today,
          adhkarCounts: nextCounts,
          completedAdhkarPeriods: Array.from(
            new Set([...prev.dailyWorship.completedAdhkarPeriods, period])
          ),
        },
      }));

      setPendingDewdrop({
        deed: sealedDeed,
        wisdom: pickDewdropWisdom('Worship', false),
      });
      return;
    }

    setState((prev) => ({
      ...prev,
      dailyWorship: {
        ...prev.dailyWorship,
        dateKey: today,
        adhkarCounts: nextCounts,
      },
    }));
  };

  const handleResetAdhkarPeriod = (period: AdhkarPeriod) => {
    const idsToClear = new Set(
      ADHKAR_COLLECTION.filter((a) => a.period === period).map((a) => a.id)
    );
    setState((prev) => {
      const nextCounts = { ...prev.dailyWorship.adhkarCounts };
      idsToClear.forEach((id) => {
        delete nextCounts[id];
      });
      return {
        ...prev,
        dailyWorship: {
          ...prev.dailyWorship,
          adhkarCounts: nextCounts,
          completedAdhkarPeriods: prev.dailyWorship.completedAdhkarPeriods.filter(
            (p) => p !== period
          ),
        },
      };
    });
  };

  const handleCompleteAdhkarPeriod = (period: AdhkarPeriod) => {
    const today = getTodayDateKey();
    const periodItems = ADHKAR_COLLECTION.filter((a) => a.period === period);
    const nextCounts = { ...state.dailyWorship.adhkarCounts };
    periodItems.forEach((item) => {
      nextCounts[item.id] = item.targetCount;
    });
    const label =
      period === 'morning'
        ? 'Morning Adhkar'
        : period === 'evening'
        ? 'Evening Adhkar'
        : 'After-Solat Adhkar';
    const sealedDeed: DeedEntry = {
      id: `adhkar-${period}-${Date.now()}`,
      pillar: 'leaves',
      category: 'Worship',
      impact: 'medium',
      isSecret: false,
      title: `Completed ${label}`,
      note: `Recited complete ${label.toLowerCase()} in serenity.`,
      timestamp: new Date().toISOString(),
      growthPoints: 20,
    };
    playDewdropSound(state.soundEnabled);
    triggerBurst('leaves', `${label} Complete · +20 pts`, false, 'medium');
    setState((prev) => ({
      ...prev,
      deeds: [sealedDeed, ...prev.deeds],
      dailyWorship: {
        ...prev.dailyWorship,
        dateKey: today,
        adhkarCounts: nextCounts,
        completedAdhkarPeriods: Array.from(
          new Set([...prev.dailyWorship.completedAdhkarPeriods, period])
        ),
      },
    }));
    setPendingDewdrop({
      deed: sealedDeed,
      wisdom: pickDewdropWisdom('Worship', false),
    });
  };

  const handleCheckInPrimary = (prompt: TimeCheckInPrompt) => {
    const today = getTodayDateKey();
    if (prompt.kind === 'waking_up') {
      const deed: DeedEntry = {
        id: `wakeup-${Date.now()}`,
        pillar: 'leaves',
        category: 'Worship',
        impact: 'small',
        isSecret: false,
        title: 'Thanked Allah upon waking up',
        note: 'Alhamdulillahil-ladhi ahyana ba’da ma amatana wa ilayhin-nushur.',
        timestamp: new Date().toISOString(),
        growthPoints: 5,
      };
      playDeedSound('leaves', state.soundEnabled);
      triggerBurst('leaves', 'Morning Gratitude · +5 pts', false, 'small');
      setState((prev) => ({
        ...prev,
        deeds: [deed, ...prev.deeds],
        dailyWorship: {
          ...prev.dailyWorship,
          dateKey: today,
          wokeUpThanked: true,
          adhkarCounts: { ...prev.dailyWorship.adhkarCounts, 'm-waking-up': 1 },
        },
      }));
      return;
    }

    if (prompt.kind === 'solat' && prompt.prayer) {
      handleConfirmPrayer(prompt.prayer);
      return;
    }

    if (prompt.kind === 'adhkar') {
      setRitualSheetTab('adhkar');
      return;
    }

    if (prompt.kind === 'before_sleep') {
      const deed: DeedEntry = {
        id: `sleep-${Date.now()}`,
        pillar: 'leaves',
        category: 'Worship',
        impact: 'small',
        isSecret: false,
        title: 'Thanked Allah & sealed the night in peace',
        note: 'Bismika Allahumma amutu wa ahya.',
        timestamp: new Date().toISOString(),
        growthPoints: 5,
      };
      playDeedSound('leaves', state.soundEnabled);
      triggerBurst('leaves', 'Night Gratitude · +5 pts', false, 'small');
      setState((prev) => ({
        ...prev,
        deeds: [deed, ...prev.deeds],
        dailyWorship: {
          ...prev.dailyWorship,
          dateKey: today,
          sleptThanked: true,
        },
      }));
    }
  };

  const handleCheckInSecondary = (prompt: TimeCheckInPrompt) => {
    if (prompt.kind === 'waking_up' || prompt.kind === 'before_sleep') {
      setRitualSheetTab('adhkar');
      return;
    }
    if (prompt.kind === 'solat') {
      setRitualSheetTab('solat');
      return;
    }
    if (prompt.kind === 'adhkar' && prompt.adhkarPeriod) {
      handleCompleteAdhkarPeriod(prompt.adhkarPeriod);
    }
  };

  const handleDismissCheckIn = (promptId: string) => {
    setDismissedCheckInIds((prev) => Array.from(new Set([...prev, promptId])));
  };

  const handleSyncRemindersToSolat = () => {
    const nextReminders = buildSolatReminders(
      prayerSchedule.timings,
      prayerSchedule.location.city
    );
    setState((prev) => ({ ...prev, reminders: nextReminders }));
  };

  const handleNiyyahSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (niyyahDraft.trim()) {
      setState((prev) => ({ ...prev, dailyNiyyah: niyyahDraft.trim() }));
    }
    setEditingNiyyah(false);
  };

  const handleAuthLogin = async (data: {
    identifier: string;
    keeperName: string;
    skyMode: SkyMode;
    dailyNiyyah: string;
    dedication: string;
  }) => {
    setAuthLoading(true);
    try {
      const { session: nextSession, remoteState } = await loginWithIdentifier(
        data.identifier,
        data.keeperName
      );
      setSession(nextSession);

      const defaults = createDefaultState();
      const nextState: DeedTreeState = remoteState
        ? {
            ...defaults,
            ...remoteState,
            species: 'olive',
            hasOnboarded: true,
            skyMode: data.skyMode,
            dedication: remoteState.dedication || data.dedication,
          }
        : {
            ...defaults,
            hasOnboarded: true,
            skyMode: data.skyMode,
            species: 'olive',
            keeperName: nextSession.displayName || data.keeperName,
            dailyNiyyah: data.dailyNiyyah,
            dedication: data.dedication,
          };

      setNiyyahDraft(nextState.dailyNiyyah);
      setState(nextState);
      await syncRemoteSanctuary(nextSession, nextState);
      playDeedSound('blossoms', nextState.soundEnabled);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestDemo = async (data: {
    skyMode: SkyMode;
    dailyNiyyah: string;
    dedication: string;
  }) => {
    setAuthLoading(true);
    try {
      const { session: guestSession } = await startGuestSession();
      setSession(guestSession);
      const defaults = createDefaultState();
      const nextState: DeedTreeState = {
        ...defaults,
        hasOnboarded: true,
        skyMode: data.skyMode,
        species: 'olive',
        keeperName: 'Traveler',
        dailyNiyyah: data.dailyNiyyah,
        dedication: data.dedication,
      };
      setNiyyahDraft(nextState.dailyNiyyah);
      setState(nextState);
      await syncRemoteSanctuary(guestSession, nextState);
      playDeedSound('blossoms', nextState.soundEnabled);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSwitchAccount = () => {
    saveStoredSession(null);
    setSession(null);
    setShowShareModal(false);
    setState((prev) => ({ ...prev, hasOnboarded: false }));
  };

  const handleResetAll = () => {
    saveStoredSession(null);
    setSession(null);
    const fresh = resetState();
    setState({ ...fresh, skyMode: 'isha' });
    setSelectedDeed(null);
    setPendingDewdrop(null);
    setPreviewStage(null);
    setShowShareModal(false);
  };

  const cycleSky = () => {
    const idx = SKY_OPTIONS.findIndex((o) => o.id === state.skyMode);
    const nextSky = SKY_OPTIONS[(idx + 1) % SKY_OPTIONS.length].id;
    setState((p) => ({ ...p, skyMode: nextSky }));
  };

  const chapters: { id: AppView; num: string; label: string; icon: React.ReactNode }[] = [
    { id: 'sanctuary', num: 'I', label: 'Sanctuary', icon: <Sprout className="w-4 h-4" /> },
    { id: 'journal', num: 'II', label: 'Journal', icon: <BookText className="w-4 h-4" /> },
    { id: 'grove', num: 'III', label: 'Forest', icon: <Trees className="w-4 h-4" /> },
    { id: 'reminders', num: 'IV', label: 'Reminders', icon: <Bell className="w-4 h-4" /> },
  ];

  const handleChangeView = (nextView: AppView) => {
    const prevIdx = chapters.findIndex((c) => c.id === view);
    const nextIdx = chapters.findIndex((c) => c.id === nextView);
    setChapterDir(nextIdx >= prevIdx ? 1 : -1);
    setView(nextView);
  };

  const chapterSwipeVariants = {
    enter: (dir: number) => ({ opacity: 0, x: dir * 32 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: dir * -32 }),
  };

  const handleExitPublicWater = () => {
    setPublicWaterHandle(null);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/water/')) {
      window.history.replaceState({}, '', '/');
    }
    if (session && session.driver !== 'local') {
      fetchRemoteSanctuary(session).then((remote) => {
        if (remote) {
          setState((prev) => ({
            ...prev,
            externalWaterCount: remote.wateredCount,
          }));
        }
      });
    }
  };

  // ZERO-SIGNUP VIRAL PUBLIC "SEND RAIN & SECRET DUA" ROUTE (/water/:handle)
  if (publicWaterHandle) {
    const isOwnPreview =
      publicWaterHandle.toLowerCase() ===
      (session?.handle || state.keeperName).toLowerCase();
    return (
      <PublicWaterPage
        handle={publicWaterHandle}
        fallbackProfile={
          isOwnPreview
            ? {
                handle: publicWaterHandle,
                keeperName: state.keeperName,
                dedication: state.dedication,
                species: state.species,
                stage: actualStage.level,
                istiqamahDays: state.istiqamahDays,
                totalDeeds: state.deeds.length,
                totalPoints,
                dailyNiyyah: state.dailyNiyyah,
                wateredCount: state.externalWaterCount,
                recentDuas: [],
              }
            : undefined
        }
        onEnterOwnSanctuary={handleExitPublicWater}
      />
    );
  }

  return (
    <div className="h-[100dvh] w-full bg-[#06120F] text-[#F2ECE0] relative overflow-hidden">
      {/* FULL-BLEED CINEMATIC ONBOARDING COVER */}
      {!state.hasOnboarded && (
        <OnboardingRitual
          initialName={state.keeperName}
          initialSkyMode={state.skyMode}
          initialNiyyah={state.dailyNiyyah}
          initialDedication={state.dedication}
          isSubmitting={authLoading}
          onLogin={handleAuthLogin}
          onContinueAsGuest={handleGuestDemo}
        />
      )}

      {/* BARE FLOATING MASTHEAD (With solid-to-fade dark-emerald scroll veil on scrollable chapters) */}
      <header
        className={`fixed top-0 inset-x-0 z-30 pointer-events-none px-5 sm:px-10 pt-4 sm:pt-7 flex items-start justify-between gap-4 transition-colors duration-300 ${
          view === 'sanctuary' ? '' : 'pb-7'
        }`}
        style={
          view === 'sanctuary'
            ? undefined
            : {
                background:
                  'linear-gradient(180deg, #06120F 0%, #06120F 58%, rgba(6, 18, 15, 0) 100%)',
              }
        }
      >
        {/* Top-Left Handcrafted Wordmark & Quiet Keeper Subtitle */}
        <div className="pointer-events-auto">
          <button
            onClick={() => setView('sanctuary')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-crest text-[17px] sm:text-[21px] tracking-[0.22em] uppercase text-[#F2ECE0] group-hover:text-[#F7DF9F] transition-colors block leading-none">
              DeedTree
            </span>
            <span className="hidden sm:block font-editorial italic text-[14px] text-[#9EB2A9] mt-1">
              {state.dedication
                ? `${state.dedication} · ${state.istiqamahDays}d steadfast`
                : session && !session.isGuest
                ? `@${session.handle} · ${state.istiqamahDays}d steadfast`
                : `${state.keeperName}’s ${species.name} · ${state.istiqamahDays}d steadfast`}
              {state.externalWaterCount > 0 && (
                <span className="text-[#5AD1A4]">
                  {' '}
                  · {state.externalWaterCount} Duas received
                </span>
              )}
            </span>
          </button>
        </div>

        {/* Top-Right Bare Whisper Controls (Zero Pill Backgrounds!) */}
        <div className="pointer-events-auto flex items-center gap-4 sm:gap-6 text-[11px] font-crest tracking-[0.18em] uppercase text-[#B5C4BC]">
          <span className="hidden sm:inline text-[#E8BC64] tabular-nums">
            {state.dewdropsCollected} Dewdrops
          </span>

          <button
            onClick={() => setShowShareModal(true)}
            className="text-[#F7DF9F] hover:text-white border-b border-[#E8BC64]/50 hover:border-[#F7DF9F] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline">Share Tree</span>
            <span className="sm:hidden">Share</span>
          </button>

          <button
            onClick={cycleSky}
            title={`Atmosphere: ${SKY_THEMES[state.skyMode].label}`}
            className="inline-flex items-center gap-1.5 hover:text-[#F7DF9F] transition-colors cursor-pointer"
            aria-label="Cycle atmosphere"
          >
            {SKY_OPTIONS.find((o) => o.id === state.skyMode)?.icon}
            <span className="hidden md:inline">
              {SKY_OPTIONS.find((o) => o.id === state.skyMode)?.label}
            </span>
          </button>

          <button
            onClick={() =>
              setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
            }
            title={state.soundEnabled ? 'Mute chimes' : 'Enable chimes'}
            className="hover:text-[#F7DF9F] transition-colors cursor-pointer"
            aria-label="Toggle sound"
          >
            {state.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-50" />
            )}
          </button>
        </div>
      </header>

      {/* BESPOKE LEFT-EDGE EXHIBITION CHAPTER RAIL (Desktop Only — Replaces Generic Bottom Pill Dock!) */}
      <nav
        aria-label="Chapters"
        className="hidden lg:flex fixed left-6 xl:left-8 top-1/2 -translate-y-1/2 z-30 flex-col gap-6"
      >
        {chapters.map((ch) => {
          const active = view === ch.id;
          return (
            <button
              key={ch.id}
              onClick={() => handleChangeView(ch.id)}
              className="group flex items-center gap-3 text-left cursor-pointer focus:outline-none"
            >
              <span
                className={`h-px transition-all duration-300 ${
                  active
                    ? 'w-7 bg-[#E8BC64]'
                    : 'w-2.5 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                }`}
              />
              <span
                className={`font-crest text-[10.5px] tracking-[0.22em] uppercase transition-colors ${
                  active
                    ? 'text-[#F7DF9F]'
                    : 'text-[#7D948B] group-hover:text-[#F2ECE0]'
                }`}
              >
                <span className="opacity-65 mr-1.5">{ch.num}</span>
                {ch.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* MAIN CREATIVE VIEWS (Locked Viewport Shell — Only Scrollable Chapters Scroll Internally) */}
      <main className="w-full h-full overflow-hidden">
        <AnimatePresence mode="wait" custom={chapterDir} initial={false}>
          {view === 'sanctuary' && (
            <motion.section
              key="stage-sanctuary"
              custom={chapterDir}
              variants={chapterSwipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-[100dvh] overflow-hidden"
            >
              {/* FULL-BLEED STUDIO-ILLUSTRATED WORLD + ANATOMICAL CONSTELLATION WAYPOINTS */}
              <LivingDeedTree
                speciesId={state.species}
                stageLevel={displayedStageLevel}
                skyMode={state.skyMode}
                needsFirstDrop={!hasPlantedToday}
                deeds={state.deeds}
                dhikrTotalToday={state.dhikrTotalToday}
                activeBurst={activeBurst}
                selectedDeedId={selectedDeed?.id ?? null}
                onSelectDeed={(d) => setSelectedDeed(d)}
                onOpenRitual={(tab) => setRitualSheetTab(tab)}
              />

              {/* FLOATING TOP-CENTER NIYYAH WHISPER (+ Compact Mobile Stage & 3 Drops Whisper cleanly above the tree) */}
              <div className="pointer-events-none fixed top-[50px] lg:top-7 left-1/2 -translate-x-1/2 z-20 text-center max-w-md w-[90%] px-2 space-y-1">
                {editingNiyyah ? (
                  <form
                    onSubmit={handleNiyyahSave}
                    className="pointer-events-auto flex justify-center"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={niyyahDraft}
                      onChange={(e) => setNiyyahDraft(e.target.value)}
                      onBlur={handleNiyyahSave}
                      className="w-full text-center bg-[#06120F]/90 border-b border-[#E8BC64] py-1 font-editorial italic text-[15px] sm:text-[17px] text-[#F2ECE0] focus:outline-none"
                    />
                  </form>
                ) : (
                  <button
                    onClick={() => {
                      setNiyyahDraft(state.dailyNiyyah);
                      setEditingNiyyah(true);
                    }}
                    title="Click to renew your Niyyah"
                    className="pointer-events-auto font-editorial italic text-[14.5px] sm:text-[18px] leading-snug line-clamp-2 text-[#DCE6E0]/92 hover:text-[#F7DF9F] transition-colors cursor-pointer drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                  >
                    “{state.dailyNiyyah}”
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setRitualSheetTab('solat')}
                  className="pointer-events-auto lg:hidden inline-flex items-center gap-1.5 font-crest text-[9px] tracking-[0.18em] uppercase text-[#E8BC64]/90 hover:text-[#F7DF9F] tabular-nums cursor-pointer"
                >
                  <span>
                    {nextPrayer.nextName} {formatTime12h(nextPrayer.nextTime)} ({nextPrayer.countdownLabel})
                  </span>
                  <span className="opacity-45">·</span>
                  <span className="text-[#5AD1A4]">
                    {state.dailyWorship.confirmedPrayers.length}/5 Solat
                  </span>
                </button>

                {activeCheckIn && (
                  <div className="pointer-events-auto lg:hidden flex flex-col items-center justify-center gap-0.5 pt-0.5">
                    <p className="font-editorial italic text-[12.5px] text-[#F7DF9F] leading-tight line-clamp-1">
                      {activeCheckIn.question}
                    </p>
                    <div className="inline-flex items-center gap-2.5 text-[8.5px] font-crest tracking-[0.15em] uppercase">
                      <button
                        type="button"
                        onClick={() => handleCheckInPrimary(activeCheckIn)}
                        className="text-[#5AD1A4] border-b border-[#5AD1A4]/60 pb-px cursor-pointer"
                      >
                        {activeCheckIn.primaryLabel}
                      </button>
                      <span className="opacity-30">·</span>
                      <button
                        type="button"
                        onClick={() => handleDismissCheckIn(activeCheckIn.id)}
                        className="text-[#7D948B] cursor-pointer"
                      >
                        Later
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* LIVE BURST WHISPER */}
              <AnimatePresence>
                {activeBurst && (
                  <motion.div
                    key={activeBurst.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="fixed top-24 left-1/2 -translate-x-1/2 z-30 font-crest text-[11px] tracking-[0.22em] uppercase text-[#F7DF9F] bg-[#06120F]/80 border border-[#E8BC64]/35 px-4 py-1.5"
                  >
                    {activeBurst.label}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* DEED MEMORY POPOVER (When clicking any glowing orb on the tree) */}
              <AnimatePresence>
                {selectedDeed && (
                  <div className="fixed bottom-40 lg:bottom-28 left-1/2 -translate-x-1/2 lg:left-[210px] lg:translate-x-0 z-30">
                    <DeedMemoryPopover
                      deed={selectedDeed}
                      onClose={() => setSelectedDeed(null)}
                    />
                  </div>
                )}
              </AnimatePresence>

              {/* MOBILE QUICK RITUAL WHISPER ROW (Seated cleanly below the bounded tree stage — ZERO orb overlap!) */}
              <div className="lg:hidden fixed bottom-[134px] inset-x-3 z-20 flex items-center justify-center gap-2.5 text-[9.5px] font-crest tracking-[0.13em] uppercase text-[#DCE6E0] whitespace-nowrap">
                <button
                  onClick={() => setRitualSheetTab('solat')}
                  className="text-[#F7DF9F] hover:text-white cursor-pointer"
                >
                  Solat
                </button>
                <span className="opacity-30">·</span>
                <button
                  onClick={() => setRitualSheetTab('adhkar')}
                  className="text-[#F7DF9F] hover:text-white cursor-pointer"
                >
                  Adhkar
                </button>
                <span className="opacity-30">·</span>
                <button
                  onClick={() => setRitualSheetTab('give')}
                  className="hover:text-[#F7DF9F] cursor-pointer"
                >
                  LaunchGood
                </button>
                <span className="opacity-30">·</span>
                <button
                  onClick={() => setRitualSheetTab('quran')}
                  className="hover:text-[#F7DF9F] cursor-pointer"
                >
                  Quran
                </button>
                <span className="opacity-30">·</span>
                <button
                  onClick={() => setRitualSheetTab('plant')}
                  className="hover:text-[#F7DF9F] cursor-pointer"
                >
                  Deeds
                </button>
              </div>

              {/* DESKTOP FRAMELESS TIME-CORRELATED SPIRITUAL CHECK-IN WHISPER (Waking Gratitude · Solat · Morning/Evening Adhkar) */}
              <AnimatePresence mode="wait">
                {activeCheckIn && (
                  <motion.div
                    key={activeCheckIn.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="hidden lg:flex fixed bottom-[92px] left-1/2 -translate-x-1/2 z-20 flex-col items-center text-center max-w-xl px-8 py-2.5 pointer-events-auto"
                    style={{
                      background:
                        'radial-gradient(ellipse 85% 95% at 50% 50%, rgba(6, 18, 15, 0.86) 0%, rgba(6, 18, 15, 0.48) 65%, transparent 100%)',
                    }}
                  >
                    <p className="font-crest text-[9px] tracking-[0.26em] uppercase text-[#E8BC64]/90">
                      {activeCheckIn.eyebrow}
                    </p>
                    <p className="font-editorial italic text-[17px] text-[#F2ECE0] leading-snug mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                      “{activeCheckIn.question}”
                    </p>
                    <div className="mt-1.5 inline-flex items-center gap-3.5 text-[10px] font-crest tracking-[0.18em] uppercase">
                      <button
                        type="button"
                        onClick={() => handleCheckInPrimary(activeCheckIn)}
                        className="text-[#F7DF9F] hover:text-white border-b border-[#E8BC64]/75 hover:border-[#F7DF9F] pb-0.5 transition-colors cursor-pointer"
                      >
                        {activeCheckIn.primaryLabel}
                      </button>
                      {activeCheckIn.secondaryLabel && (
                        <>
                          <span className="text-white/20">·</span>
                          <button
                            type="button"
                            onClick={() => handleCheckInSecondary(activeCheckIn)}
                            className="text-[#5AD1A4] hover:text-[#F7DF9F] transition-colors cursor-pointer"
                          >
                            {activeCheckIn.secondaryLabel}
                          </button>
                        </>
                      )}
                      <span className="text-white/20">·</span>
                      <button
                        type="button"
                        onClick={() => handleDismissCheckIn(activeCheckIn.id)}
                        className="text-[#7D948B] hover:text-[#F2ECE0] transition-colors cursor-pointer"
                      >
                        Later
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* MOBILE ARCHITECTURAL BRASS BOOK-CLASP ("Plant a Deed") */}
              <div className="lg:hidden fixed bottom-[74px] left-1/2 -translate-x-1/2 z-30">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setLogModalCategory('Kindness')}
                  aria-label="Log a Good Deed"
                  className="relative group h-[44px] px-7 bg-[#071813]/92 hover:bg-[#E8BC64] border border-[#E8BC64]/70 hover:border-[#F7DF9F] backdrop-blur-md flex items-center justify-center cursor-pointer focus:outline-none transition-all duration-300 shadow-[0_10px_34px_rgba(0,0,0,0.65),0_0_26px_rgba(232,188,100,0.22)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[3px] border border-[#E8BC64]/28 group-hover:border-[#06120F]/25 transition-colors duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[4.5px] top-1/2 -translate-y-1/2 w-[8px] h-[8px] rotate-45 bg-[#06120F] border border-[#E8BC64]/85 group-hover:bg-[#F7DF9F] group-hover:border-[#06120F] transition-colors duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-[4.5px] top-1/2 -translate-y-1/2 w-[8px] h-[8px] rotate-45 bg-[#06120F] border border-[#E8BC64]/85 group-hover:bg-[#F7DF9F] group-hover:border-[#06120F] transition-colors duration-300"
                  />
                  <span className="relative inline-flex items-center justify-center gap-2.5 leading-none">
                    <span className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full border border-[#E8BC64]/65 group-hover:border-[#06120F]/50 transition-colors">
                      <Plus className="w-2.5 h-2.5 text-[#F7DF9F] group-hover:text-[#06120F] transition-colors" />
                    </span>
                    <span className="font-crest text-[10.5px] leading-none tracking-[0.22em] -mr-[0.22em] uppercase text-[#F7DF9F] group-hover:text-[#06120F] font-semibold whitespace-nowrap translate-y-[0.5px] transition-colors">
                      Plant a Deed
                    </span>
                  </span>
                </motion.button>
              </div>

              {/* DESKTOP UNIFIED SYMMETRICAL 3-COLUMN SANCTUARY FOOTER (Balanced 2-Line Flanks + Generous Breathing Room) */}
              <footer className="hidden lg:grid fixed bottom-0 inset-x-0 z-20 grid-cols-[1fr_auto_1fr] items-center px-10 xl:px-14 pb-7 pt-6 pointer-events-none bg-gradient-to-t from-[#06120F]/90 via-[#06120F]/45 to-transparent">
                {/* LEFT COLUMN: 2-Line Solat Rhythm + Quiet 3 Drops */}
                <div className="pointer-events-auto justify-self-start flex flex-col items-start gap-2.5">
                  <div className="inline-flex items-center gap-2.5 text-[10.5px] font-crest tracking-[0.16em] uppercase whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setRitualSheetTab('solat')}
                      className="inline-flex items-center gap-2 text-[#F2ECE0] hover:text-[#F7DF9F] cursor-pointer transition-colors"
                      title={`Next Solat in ${nextPrayer.countdownLabel}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5AD1A4] shadow-[0_0_8px_#5AD1A4]" />
                      <span className="text-[#F7DF9F]">
                        {nextPrayer.nextName} {formatTime12h(nextPrayer.nextTime)}
                      </span>
                      <span className="text-white/25">·</span>
                      <span className="text-[#9EB2A9]">
                        {state.dailyWorship.confirmedPrayers.length}/5 Solat
                      </span>
                    </button>
                    <span className="text-white/25">·</span>
                    <button
                      type="button"
                      onClick={() => setRitualSheetTab('adhkar')}
                      className="text-[#E8BC64] hover:text-[#F7DF9F] cursor-pointer transition-colors"
                    >
                      Adhkar →
                    </button>
                  </div>

                  <div className="flex items-center gap-5">
                    {[
                      {
                        label: 'Worship',
                        done: todaysDrops.worship,
                        action: () => setRitualSheetTab('presence'),
                      },
                      {
                        label: 'Reflection',
                        done: todaysDrops.reflection,
                        action: () => setRitualSheetTab('quran'),
                      },
                      {
                        label: 'Mercy',
                        done: todaysDrops.mercy,
                        action: () => setRitualSheetTab('give'),
                      },
                    ].map((drop) => (
                      <button
                        key={drop.label}
                        onClick={drop.action}
                        className="group flex items-center gap-2 text-[12px] cursor-pointer focus:outline-none"
                      >
                        <span
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            drop.done
                              ? 'bg-[#F7DF9F] shadow-[0_0_10px_2px_rgba(232,188,100,0.8)]'
                              : 'border border-[#E8BC64]/50 group-hover:border-[#F7DF9F]'
                          }`}
                        />
                        <span
                          className={`transition-colors ${
                            drop.done
                              ? 'text-[#DCE6E0]'
                              : 'text-[#7A9188] group-hover:text-[#F7DF9F]'
                          }`}
                        >
                          {drop.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* CENTER COLUMN: Architectural Brass Book-Clasp with Generous Side Whitespace */}
                <div className="pointer-events-auto justify-self-center px-10 xl:px-16">
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setLogModalCategory('Kindness')}
                    aria-label="Log a Good Deed"
                    className="relative group h-[46px] px-8 xl:px-9 bg-[#071813]/92 hover:bg-[#E8BC64] border border-[#E8BC64]/70 hover:border-[#F7DF9F] backdrop-blur-md flex items-center justify-center cursor-pointer focus:outline-none transition-all duration-300 shadow-[0_10px_34px_rgba(0,0,0,0.65),0_0_26px_rgba(232,188,100,0.22)] hover:shadow-[0_12px_40px_rgba(232,188,100,0.38)]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[3px] border border-[#E8BC64]/28 group-hover:border-[#06120F]/25 transition-colors duration-300"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[4.5px] top-1/2 -translate-y-1/2 w-[8px] h-[8px] rotate-45 bg-[#06120F] border border-[#E8BC64]/85 group-hover:bg-[#F7DF9F] group-hover:border-[#06120F] transition-colors duration-300"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-[4.5px] top-1/2 -translate-y-1/2 w-[8px] h-[8px] rotate-45 bg-[#06120F] border border-[#E8BC64]/85 group-hover:bg-[#F7DF9F] group-hover:border-[#06120F] transition-colors duration-300"
                    />
                    <span className="relative inline-flex items-center justify-center gap-2.5 leading-none">
                      <span className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full border border-[#E8BC64]/65 group-hover:border-[#06120F]/50 transition-colors">
                        <Plus className="w-2.5 h-2.5 text-[#F7DF9F] group-hover:text-[#06120F] transition-colors" />
                      </span>
                      <span className="font-crest text-[11px] leading-none tracking-[0.22em] -mr-[0.22em] uppercase text-[#F7DF9F] group-hover:text-[#06120F] font-semibold whitespace-nowrap translate-y-[0.5px] transition-colors">
                        Plant a Deed
                      </span>
                    </span>
                  </motion.button>
                </div>

                {/* RIGHT COLUMN: Symmetrical 2-Line Growth Stage & Roman Season Dial */}
                <div className="pointer-events-auto justify-self-end flex flex-col items-end gap-2">
                  <div className="flex items-baseline gap-2.5 whitespace-nowrap">
                    <span className="font-arabic text-[16px] text-[#E8BC64]/90 leading-none">
                      {displayedStage.arabicTitle}
                    </span>
                    <span className="font-display text-[22px] xl:text-[24px] text-[#F2ECE0] leading-none">
                      {displayedStage.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] whitespace-nowrap">
                    <span className="text-[#7A9188] tabular-nums">
                      {nextStage && previewStage === null
                        ? `${nextStage.minPoints - totalPoints} pts to Stage ${ROMAN[nextStage.level - 1]}`
                        : `${totalPoints} pts`}
                    </span>
                    <span className="text-white/20">·</span>
                    <div className="flex items-center gap-2 border-b border-white/10">
                      {[1, 2, 3, 4, 5].map((lvl) => {
                        const active = displayedStageLevel === lvl;
                        return (
                          <button
                            key={lvl}
                            onClick={() =>
                              setPreviewStage((curr) =>
                                curr === lvl || (curr === null && actualStage.level === lvl)
                                  ? null
                                  : lvl
                              )
                            }
                            title={`Stage ${lvl}: ${TREE_STAGES[lvl - 1].name}`}
                            className={`relative font-crest text-[10.5px] px-1 pb-1 transition-colors cursor-pointer ${
                              active
                                ? 'text-[#F7DF9F]'
                                : 'text-[#6F867D] hover:text-[#F2ECE0]'
                            }`}
                          >
                            {ROMAN[lvl - 1]}
                            {active && (
                              <motion.span
                                layoutId="stageDialUnderline"
                                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                              />
                            )}
                          </button>
                        );
                      })}
                      {previewStage !== null && (
                        <button
                          onClick={() => setPreviewStage(null)}
                          className="text-[9.5px] font-crest tracking-[0.14em] uppercase text-[#5AD1A4] ml-1 pb-1 cursor-pointer"
                        >
                          Live
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </footer>
            </motion.section>
          )}

          {view === 'journal' && (
            <motion.div
              key="stage-journal"
              custom={chapterDir}
              variants={chapterSwipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <DeedJournal
                deeds={state.deeds}
                istiqamahDays={state.istiqamahDays}
                dewdropsCollected={state.dewdropsCollected}
                graceDaysAvailable={state.graceDaysAvailable}
                hijriDate={prayerSchedule.hijri}
                onForgeMercyShield={handleForgeMercyShield}
                onOpenLogModal={(cat) => setLogModalCategory(cat || 'Kindness')}
              />
            </motion.div>
          )}

          {view === 'grove' && (
            <motion.div
              key="stage-grove"
              custom={chapterDir}
              variants={chapterSwipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <CommunityGrove
                keeperName={state.keeperName}
                keeperSpecies={state.species}
                keeperStage={actualStage.level}
                keeperStreak={state.istiqamahDays}
                keeperDeeds={state.deeds}
                circle={state.circle}
                companions={mergedCompanions}
                liveCircleCount={liveCircleMembers.length}
                syncingCircle={syncingCircle}
                onRefreshCircle={() => void refreshLiveCircle()}
                onSendWaterDua={handleSendWaterDua}
                onCreateCircle={handleCreateCircle}
                onJoinCircle={handleJoinCircle}
                onAddCompanion={handleAddCompanion}
              />
            </motion.div>
          )}

          {view === 'reminders' && (
            <motion.div
              key="stage-reminders"
              custom={chapterDir}
              variants={chapterSwipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <RemindersView
                reminders={state.reminders}
                prayerSchedule={prayerSchedule}
                nextPrayer={nextPrayer}
                dailyWorship={state.dailyWorship}
                loadingLocation={loadingLocation}
                onDetectGpsLocation={handleDetectGpsLocation}
                onSelectLocation={handleSelectPrayerLocation}
                onConfirmPrayer={handleConfirmPrayer}
                onSyncRemindersToSolat={handleSyncRemindersToSolat}
                onOpenSolatAdhkar={() => setRitualSheetTab('adhkar')}
                onToggleReminder={handleToggleReminder}
                onUpdateReminder={handleUpdateReminder}
                onAddReminder={handleAddReminder}
                onDeleteReminder={handleDeleteReminder}
                onTriggerTestNotification={fireLiveNotification}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* MINIMAL MOBILE NAVIGATION HAIRLINE (Only < lg, Flush Sliding Gold Top Indicator) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#06120F]/96 backdrop-blur-md border-t border-white/10 px-3"
      >
        <div className="grid grid-cols-4 items-center">
          {chapters.map((ch) => {
            const active = view === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => handleChangeView(ch.id)}
                className={`relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 text-[9.5px] font-crest tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  active ? 'text-[#F7DF9F]' : 'text-[#748B82]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobileNavIndicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute left-3 right-3 -top-px h-[2px] bg-[#E8BC64]"
                  />
                )}
                {ch.icon}
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* LIVE GENTLE REMINDER NOTIFICATION BANNER */}
      <AnimatePresence>
        {liveReminderBanner && (
          <motion.div
            key={liveReminderBanner.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 right-4 left-4 sm:left-auto sm:right-8 z-50 sm:w-[390px]"
          >
            <div className="folio-surface border border-[#E8BC64]/45 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                <span className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#E8BC64]">
                  Reminder · {liveReminderBanner.label}
                </span>
                <button
                  onClick={() => setLiveReminderBanner(null)}
                  className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
                  aria-label="Dismiss reminder"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-editorial italic text-[16.5px] text-[#F2ECE0] leading-snug">
                “{liveReminderBanner.prompt}”
              </p>
              <div className="flex items-center gap-4 pt-1">
                <button
                  onClick={() => {
                    setLiveReminderBanner(null);
                    setLogModalCategory('Kindness');
                  }}
                  className="px-4 py-2 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[10.5px] tracking-[0.16em] uppercase font-semibold cursor-pointer"
                >
                  Water My Tree
                </button>
                <button
                  onClick={() => setLiveReminderBanner(null)}
                  className="text-[12px] text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
                >
                  Later
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RIGHT-EDGE ARCHIVAL RITUAL FOLIO DRAWER */}
      <AnimatePresence>
        {ritualSheetTab && (
          <ActionDrawer
            activeTab={ritualSheetTab}
            onChangeTab={setRitualSheetTab}
            pillarFilter={pillarFilter}
            onChangePillarFilter={setPillarFilter}
            deeds={state.deeds}
            reflectedAyahIds={state.reflectedAyahIds}
            ayahNotes={state.ayahNotes}
            supportedCampaignIds={state.supportedCampaignIds}
            dhikrTotalToday={state.dhikrTotalToday}
            prayerSchedule={prayerSchedule}
            nextPrayer={nextPrayer}
            loadingLocation={loadingLocation}
            dailyWorship={state.dailyWorship}
            autoSyncSkyToSolat={state.autoSyncSkyToSolat}
            onToggleAutoSyncSky={() =>
              setState((prev) => ({
                ...prev,
                autoSyncSkyToSolat: !prev.autoSyncSkyToSolat,
              }))
            }
            onDetectGpsLocation={handleDetectGpsLocation}
            onSelectLocation={handleSelectPrayerLocation}
            onConfirmPrayer={handleConfirmPrayer}
            onTapAdhkar={handleTapAdhkar}
            onResetAdhkarPeriod={handleResetAdhkarPeriod}
            onSyncRemindersToSolat={handleSyncRemindersToSolat}
            onClose={() => setRitualSheetTab(null)}
            onOpenLogModal={(cat) => setLogModalCategory(cat || 'Kindness')}
            onPlantDeed={handlePlantDeed}
            onSaveAyahNote={(ayahId, note) =>
              setState((prev) => ({
                ...prev,
                ayahNotes: { ...prev.ayahNotes, [ayahId]: note },
              }))
            }
            onMarkAyahReflected={(ayahId) =>
              setState((prev) => ({
                ...prev,
                reflectedAyahIds: Array.from(
                  new Set([...prev.reflectedAyahIds, ayahId])
                ),
              }))
            }
            onDhikrTap={handleDhikrTap}
          />
        )}
      </AnimatePresence>

      {/* LOG A GOOD DEED FOLIO */}
      <AnimatePresence>
        {logModalCategory && (
          <LogDeedModal
            initialCategory={logModalCategory}
            onClose={() => setLogModalCategory(null)}
            onSubmit={handlePlantDeed}
          />
        )}
      </AnimatePresence>

      {/* DEWDROP WISDOM CELEBRATION */}
      <AnimatePresence>
        {pendingDewdrop && (
          <DewdropWisdomToast
            deed={pendingDewdrop.deed}
            wisdom={pendingDewdrop.wisdom}
            onCollect={handleCollectDewdrop}
            onDismiss={() => setPendingDewdrop(null)}
          />
        )}
      </AnimatePresence>

      {/* SHARE TREE ARCHWAY SEED CARD MODAL */}
      <AnimatePresence>
        {showShareModal && (
          <BotanicalPlateModal
            state={state}
            session={session}
            onClose={() => setShowShareModal(false)}
            onChangeSkyMode={(sky) => setState((prev) => ({ ...prev, skyMode: sky }))}
            onChangeDedication={(dedication) =>
              setState((prev) => ({ ...prev, dedication }))
            }
            onPreviewWaterPage={(handle) => {
              setShowShareModal(false);
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', `/water/${encodeURIComponent(handle)}`);
              }
              setPublicWaterHandle(handle);
            }}
            onSwitchAccount={handleSwitchAccount}
            onResetAll={handleResetAll}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
