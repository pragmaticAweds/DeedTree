import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  AYAH_REFLECTIONS,
  DEED_CATALOG,
  PILLAR_META,
} from '../data/botanicalData';
import type {
  AdhkarPeriod,
  DailyWorshipLog,
  DeedCategory,
  DeedEntry,
  DeedImpact,
  LaunchGoodCampaign,
  PillarId,
  PrayerLocation,
  PrayerName,
  PrayerSchedule,
} from '../types/deed';
import type { NextPrayerSummary } from '../utils/prayerTimes';
import {
  fetchLaunchGoodCampaigns,
  reportCampaignImpression,
} from '../utils/ummahApi';
import { AdhkarPanel } from './AdhkarPanel';
import { SolatAdhkarPanel } from './SolatAdhkarPanel';

export type RitualTab = 'solat' | 'adhkar' | 'plant' | 'give' | 'quran' | 'presence';

interface ActionDrawerProps {
  activeTab: RitualTab;
  onChangeTab: (tab: RitualTab) => void;
  pillarFilter: PillarId | 'all';
  onChangePillarFilter: (pillar: PillarId | 'all') => void;
  deeds: DeedEntry[];
  reflectedAyahIds: string[];
  ayahNotes: Record<string, string>;
  supportedCampaignIds: string[];
  dhikrTotalToday: number;
  prayerSchedule: PrayerSchedule;
  nextPrayer: NextPrayerSummary;
  loadingLocation: boolean;
  dailyWorship: DailyWorshipLog;
  autoSyncSkyToSolat: boolean;
  onToggleAutoSyncSky: () => void;
  onDetectGpsLocation: () => void;
  onSelectLocation: (loc: PrayerLocation) => void;
  onConfirmPrayer: (prayer: PrayerName) => void;
  onTapAdhkar: (adhkarId: string, targetCount: number, period: AdhkarPeriod) => void;
  onResetAdhkarPeriod: (period: AdhkarPeriod) => void;
  onSyncRemindersToSolat: () => void;
  onClose: () => void;
  onOpenLogModal: (defaultCategory?: DeedCategory) => void;
  onPlantDeed: (payload: {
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
  }) => void;
  onSaveAyahNote: (ayahId: string, note: string) => void;
  onMarkAyahReflected: (ayahId: string) => void;
  onDhikrTap: (newCount: number) => void;
}

const DHIKR_PHRASES = [
  { arabic: 'سُبْحَانَ اللَّهِ', translit: 'SubhanAllah', meaning: 'Glory be to Allah' },
  { arabic: 'الْحَمْدُ لِلَّهِ', translit: 'Alhamdulillah', meaning: 'All praise belongs to Allah' },
  { arabic: 'اللَّهُ أَكْبَرُ', translit: 'Allahu Akbar', meaning: 'Allah is Greatest' },
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', translit: 'Astaghfirullah', meaning: 'I seek Allah’s forgiveness' },
];

export const ActionDrawer: React.FC<ActionDrawerProps> = ({
  activeTab,
  onChangeTab,
  pillarFilter,
  onChangePillarFilter,
  reflectedAyahIds,
  ayahNotes,
  supportedCampaignIds,
  dhikrTotalToday,
  prayerSchedule,
  nextPrayer,
  loadingLocation,
  dailyWorship,
  autoSyncSkyToSolat,
  onToggleAutoSyncSky,
  onDetectGpsLocation,
  onSelectLocation,
  onConfirmPrayer,
  onTapAdhkar,
  onResetAdhkarPeriod,
  onSyncRemindersToSolat,
  onClose,
  onOpenLogModal,
  onPlantDeed,
  onSaveAyahNote,
  onMarkAyahReflected,
  onDhikrTap,
}) => {
  const [justPlantedId, setJustPlantedId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<LaunchGoodCampaign[]>([]);
  const [campaignSource, setCampaignSource] = useState<'live' | 'curated' | 'loading'>('loading');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [ayahIdx, setAyahIdx] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phraseDir, setPhraseDir] = useState<1 | -1>(1);
  const [sessionBeads, setSessionBeads] = useState(0);
  const [swipeDir, setSwipeDir] = useState<1 | -1>(1);
  const [filterDir, setFilterDir] = useState<1 | -1>(1);
  const [adhkarPeriodInit, setAdhkarPeriodInit] = useState<AdhkarPeriod>(
    nextPrayer.recommendedAdhkar
  );
  const pillarOrder: (PillarId | 'all')[] = ['all', 'roots', 'trunk', 'leaves', 'blossoms'];
  const handleSelectPillarFilter = (next: PillarId | 'all') => {
    setFilterDir(
      pillarOrder.indexOf(next) >= pillarOrder.indexOf(pillarFilter) ? 1 : -1
    );
    onChangePillarFilter(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    fetchLaunchGoodCampaigns().then(({ campaigns: list, source }) => {
      if (!active) return;
      setCampaigns(list);
      setCampaignSource(source);
      list.forEach((c) => reportCampaignImpression(c));
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredTemplates =
    pillarFilter === 'all'
      ? DEED_CATALOG
      : DEED_CATALOG.filter((d) => d.pillar === pillarFilter);

  const currentAyah = AYAH_REFLECTIONS[ayahIdx];
  const currentPhrase = DHIKR_PHRASES[phraseIdx];

  const handleQuickPlant = (
    templateId: string,
    pillar: PillarId,
    category: DeedCategory,
    impact: DeedImpact,
    isSecret: boolean | undefined,
    title: string,
    subtitle: string,
    growthPoints: number
  ) => {
    onPlantDeed({
      pillar,
      category,
      impact,
      isSecret,
      title,
      note: subtitle,
      growthPoints,
    });
    setJustPlantedId(templateId);
    window.setTimeout(() => setJustPlantedId(null), 1200);
  };

  const handleGiveCampaign = (campaign: LaunchGoodCampaign) => {
    window.open(campaign.clickUrl, '_blank', 'noopener,noreferrer');
    onPlantDeed({
      pillar: 'roots',
      category: 'Charity',
      impact: 'big',
      isSecret: true,
      title: `Supported LaunchGood: ${campaign.title.slice(0, 44)}${campaign.title.length > 44 ? '…' : ''}`,
      note: 'Watered my DeedTree roots through real community charity on LaunchGood.',
      growthPoints: 30,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
    });
  };

  const handleTurnAyahToDeed = () => {
    onMarkAyahReflected(currentAyah.id);
    onPlantDeed({
      pillar: 'leaves',
      category: 'Worship',
      impact: 'medium',
      isSecret: false,
      title: currentAyah.actionTitle,
      note: ayahNotes[currentAyah.id]?.trim() || currentAyah.actionSubtitle,
      growthPoints: 15,
      ayahRef: currentAyah.surahRef,
    });
  };

  const handleBeadTap = () => {
    const next = sessionBeads + 1;
    setSessionBeads(next);
    onDhikrTap(dhikrTotalToday + 1);
  };

  const handleSealDhikr = () => {
    if (sessionBeads === 0) return;
    onPlantDeed({
      pillar: 'trunk',
      category: 'Worship',
      impact: sessionBeads >= 33 ? 'medium' : 'small',
      isSecret: false,
      title: `${sessionBeads}× ${currentPhrase.translit} in quiet presence`,
      note: `“${currentPhrase.meaning}” — sealed into the rings of my tree.`,
      growthPoints: sessionBeads >= 33 ? 15 : 5,
    });
    setSessionBeads(0);
  };

  const tabs: { id: RitualTab; label: string }[] = [
    { id: 'solat', label: 'Solat' },
    { id: 'adhkar', label: 'Adhkar' },
    { id: 'give', label: 'LaunchGood' },
    { id: 'presence', label: 'Dhikr' },
    { id: 'quran', label: 'Quran' },
    { id: 'plant', label: 'Deeds' },
  ];

  const handleSelectTab = (nextTab: RitualTab) => {
    const prevIdx = tabs.findIndex((t) => t.id === activeTab);
    const nextIdx = tabs.findIndex((t) => t.id === nextTab);
    setSwipeDir(nextIdx >= prevIdx ? 1 : -1);
    onChangeTab(nextTab);
  };

  const tabSwipeVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 34 : -34,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -34 : 34,
      opacity: 0,
    }),
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      {/* Bespoke Right-Edge Archival Folio Drawer */}
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 280, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] h-full folio-surface border-l border-[#E8BC64]/25 flex flex-col shadow-[-24px_0_70px_rgba(0,0,0,0.75)]"
      >
        {/* Drawer Header — Flush Tabs with Zero Extra Space Below Border */}
        <div className="px-5 sm:px-7 pt-6 sm:pt-7 pb-0 border-b border-white/10 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="overflow-hidden">
              <p className="font-crest text-[10px] tracking-[0.28em] uppercase text-[#E8BC64]">
                Sanctuary Folio
              </p>
              <AnimatePresence mode="wait" custom={swipeDir} initial={false}>
                <motion.h2
                  key={activeTab}
                  custom={swipeDir}
                  initial={{ x: swipeDir * 16, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: swipeDir * -16, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-3xl sm:text-4xl font-normal text-[#F2ECE0] leading-none mt-1"
                >
                  {activeTab === 'solat'
                    ? 'Solat Rhythm'
                    : activeTab === 'adhkar'
                    ? 'Daily Adhkar'
                    : activeTab === 'give'
                    ? 'Water the Roots'
                    : activeTab === 'presence'
                    ? 'Quiet Presence'
                    : activeTab === 'quran'
                    ? 'Illuminate Leaves'
                    : 'Harvest Kindness'}
                </motion.h2>
              </AnimatePresence>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
              aria-label="Close folio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 text-[12px] overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`relative pb-3 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-[#F7DF9F] font-medium'
                      : 'text-[#7D948B] hover:text-[#F2ECE0]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="folioActiveUnderline"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Body with Smooth Directional Swipe Transitions */}
        <div className="px-5 sm:px-7 py-6 overflow-y-auto overflow-x-hidden overscroll-contain flex-1">
          <AnimatePresence mode="wait" custom={swipeDir} initial={false}>
            {/* SOLAT TIMES & 5 DAILY CONFIRMATIONS */}
            {activeTab === 'solat' && (
              <motion.div
                key="folio-solat"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <SolatAdhkarPanel
                  schedule={prayerSchedule}
                  nextPrayer={nextPrayer}
                  loadingLocation={loadingLocation}
                  dailyWorship={dailyWorship}
                  autoSyncSkyToSolat={autoSyncSkyToSolat}
                  onToggleAutoSyncSky={onToggleAutoSyncSky}
                  onDetectGpsLocation={onDetectGpsLocation}
                  onSelectLocation={onSelectLocation}
                  onConfirmPrayer={onConfirmPrayer}
                  onSyncRemindersToSolat={onSyncRemindersToSolat}
                  onOpenAdhkarTab={(p) => {
                    setAdhkarPeriodInit(p);
                    handleSelectTab('adhkar');
                  }}
                />
              </motion.div>
            )}

            {/* COMPLETE DEDICATED ADHKAR TAB (Morning · Evening · After Solat) */}
            {activeTab === 'adhkar' && (
              <motion.div
                key="folio-adhkar"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <AdhkarPanel
                  key={adhkarPeriodInit}
                  initialPeriod={adhkarPeriodInit}
                  dailyWorship={dailyWorship}
                  onTapAdhkar={onTapAdhkar}
                  onResetAdhkarPeriod={onResetAdhkarPeriod}
                />
              </motion.div>
            )}

            {/* DAILY DEEDS */}
            {activeTab === 'plant' && (
              <motion.div
                key="folio-plant"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10">
                  <div className="flex items-center gap-4 text-[12px]">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'roots', label: 'Roots' },
                      { id: 'trunk', label: 'Trunk' },
                      { id: 'leaves', label: 'Leaves' },
                      { id: 'blossoms', label: 'Fruit' },
                    ].map((f) => {
                      const active = pillarFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          onClick={() => handleSelectPillarFilter(f.id as PillarId | 'all')}
                          className={`relative pb-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'text-[#F7DF9F] font-medium'
                              : 'text-[#748B82] hover:text-[#F2ECE0]'
                          }`}
                        >
                          {f.label}
                          {active && (
                            <motion.span
                              layoutId="folioPillarUnderline"
                              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                              className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenLogModal('Kindness');
                    }}
                    className="pb-2.5 inline-flex items-center gap-1 text-[10.5px] font-crest tracking-[0.14em] uppercase text-[#E8BC64] hover:text-[#F7DF9F] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Custom
                  </button>
                </div>

                <div className="overflow-x-hidden">
                  <AnimatePresence mode="wait" custom={filterDir} initial={false}>
                    <motion.div
                      key={pillarFilter}
                      custom={filterDir}
                      initial={{ x: filterDir * 24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: filterDir * -24, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="divide-y divide-white/[0.08]"
                    >
                  {filteredTemplates.map((item) => {
                    const meta = PILLAR_META[item.pillar];
                    const planted = justPlantedId === item.id;
                    return (
                      <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-crest tracking-[0.18em] uppercase text-[#7E968D] flex items-center gap-1.5">
                            <span className="text-[#5AD1A4]">{meta.anatomy}</span>
                            <span>· +{item.growthPoints}</span>
                            {item.defaultSecret && (
                              <span className="text-[#E8BC64] inline-flex items-center gap-0.5">
                                · <Lock className="w-2.5 h-2.5" /> Sirr
                              </span>
                            )}
                          </p>
                          <p className="font-display text-[22px] text-[#F2ECE0] leading-snug mt-0.5">
                            {item.title}
                          </p>
                          <p className="font-editorial italic text-[14.5px] text-[#8EA49B] line-clamp-1">
                            {item.subtitle}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            handleQuickPlant(
                              item.id,
                              item.pillar,
                              item.category,
                              item.impact,
                              item.defaultSecret,
                              item.title,
                              item.subtitle,
                              item.growthPoints
                            )
                          }
                          className={`shrink-0 px-3.5 py-1.5 border text-[10.5px] font-crest tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                            planted
                              ? 'border-[#5AD1A4] bg-[#5AD1A4] text-[#06120F]'
                              : 'border-[#E8BC64]/50 text-[#F7DF9F] hover:bg-[#E8BC64] hover:text-[#06120F]'
                          }`}
                        >
                          {planted ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3 h-3" /> Done
                            </span>
                          ) : (
                            'Plant'
                          )}
                        </button>
                      </div>
                    );
                  })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* LAUNCHGOOD */}
            {activeTab === 'give' && (
              <motion.div
                key="folio-give"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <p className="font-editorial italic text-[16px] text-[#9EB2A9] border-l border-[#E8BC64]/60 pl-4">
                  {campaignSource === 'live'
                    ? 'Connected live to LaunchGood via UmmahAPI. Every gift waters your Sadaqah Jariyah roots and blooms a golden fruit.'
                    : 'Verified LaunchGood causes. Every gift waters your Sadaqah Jariyah roots in quiet secrecy.'}
                </p>

                <div className="divide-y divide-white/10">
                  {campaigns.map((camp) => {
                    const supported = supportedCampaignIds.includes(camp.id);
                    const showImage = Boolean(camp.imageLandscape) && !failedImages[camp.id];
                    return (
                      <article key={camp.id} className="py-5 space-y-3">
                        {showImage && (
                          <div
                            className={`w-full overflow-hidden border border-white/10 transition-all ${
                              loadedImages[camp.id] ? 'h-36' : 'h-0 border-0'
                            }`}
                          >
                            <img
                              src={camp.imageLandscape}
                              alt={camp.title}
                              onLoad={() =>
                                setLoadedImages((prev) => ({ ...prev, [camp.id]: true }))
                              }
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [camp.id]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between text-[10px] font-crest tracking-[0.18em] uppercase text-[#5AD1A4]">
                          <span>{camp.category}</span>
                          {camp.zakatEligible && (
                            <span className="text-[#E8BC64]">Zakat Eligible</span>
                          )}
                        </div>
                        <h3 className="font-display text-[25px] text-[#F2ECE0] leading-snug">
                          {camp.title}
                        </h3>
                        <p className="text-[13px] text-[#9EB2A9] leading-relaxed">
                          {camp.description}
                        </p>
                        <div className="pt-1 flex items-center justify-between">
                          <button
                            onClick={() => handleGiveCampaign(camp)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
                          >
                            <span>{camp.cta}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          {supported && (
                            <span className="text-[11.5px] text-[#5AD1A4] inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Watered
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* QURAN */}
            {activeTab === 'quran' && (
              <motion.div
                key="folio-quran"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between text-[10.5px] font-crest tracking-[0.18em] uppercase text-[#E8BC64]">
                  <span>{currentAyah.surahRef}</span>
                  <button
                    onClick={() => setAyahIdx((i) => (i + 1) % AYAH_REFLECTIONS.length)}
                    className="inline-flex items-center gap-1.5 text-[#9EB2A9] hover:text-[#F7DF9F] cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Next Verse
                  </button>
                </div>

                <div className="py-5 border-t border-b border-[#E8BC64]/25 space-y-4">
                  <p
                    dir="rtl"
                    className="font-arabic text-[27px] text-[#F7DF9F] text-right leading-[2.15]"
                  >
                    {currentAyah.arabic}
                  </p>
                  <p className="font-editorial italic text-[18px] text-[#F2ECE0] leading-relaxed pl-4 border-l border-[#E8BC64]/60">
                    “{currentAyah.translation}”
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] text-[#9EB2A9]">
                    {currentAyah.prompt}
                  </label>
                  <textarea
                    rows={2}
                    value={ayahNotes[currentAyah.id] || ''}
                    onChange={(e) => onSaveAyahNote(currentAyah.id, e.target.value)}
                    placeholder="Write a personal reflection…"
                    className="w-full bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-2 font-editorial italic text-[16px] text-[#F2ECE0] placeholder:text-[#6D857C] focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 space-y-3">
                  <p className="text-[10px] font-crest tracking-[0.2em] uppercase text-[#5AD1A4]">
                    Living Action · {currentAyah.actionTitle}
                  </p>
                  <button
                    onClick={handleTurnAyahToDeed}
                    className="w-full py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.18em] uppercase font-semibold cursor-pointer"
                  >
                    {reflectedAyahIds.includes(currentAyah.id)
                      ? 'Unfurl Another Leaf'
                      : 'Plant Reflection into Canopy'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* DHIKR ASTROLABE TASBIH */}
            {activeTab === 'presence' && (
              <motion.div
                key="folio-presence"
                custom={swipeDir}
                variants={tabSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6 text-center"
              >
                <div className="flex items-center justify-center gap-x-4 text-[12px] border-b border-white/10 overflow-x-auto no-scrollbar">
                  {DHIKR_PHRASES.map((p, idx) => {
                    const active = phraseIdx === idx;
                    return (
                      <button
                        key={p.translit}
                        onClick={() => {
                          setPhraseDir(idx >= phraseIdx ? 1 : -1);
                          setPhraseIdx(idx);
                          setSessionBeads(0);
                        }}
                        className={`relative pb-2.5 whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'text-[#F7DF9F] font-medium'
                            : 'text-[#7E968D] hover:text-[#F2ECE0]'
                        }`}
                      >
                        {p.translit}
                        {active && (
                          <motion.span
                            layoutId="dhikrPhraseUnderline"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="py-4 flex flex-col items-center">
                  <div className="overflow-hidden w-full mb-7">
                    <AnimatePresence mode="wait" custom={phraseDir} initial={false}>
                      <motion.div
                        key={currentPhrase.translit}
                        custom={phraseDir}
                        initial={{ x: phraseDir * 24, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: phraseDir * -24, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p dir="rtl" className="font-arabic text-3xl text-[#F7DF9F]">
                          {currentPhrase.arabic}
                        </p>
                        <p className="font-editorial italic text-[16px] text-[#9EB2A9]">
                          {currentPhrase.meaning}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    onClick={handleBeadTap}
                    className="relative w-44 h-44 rounded-full flex flex-col items-center justify-center cursor-pointer select-none group"
                  >
                    <span className="absolute inset-0 rounded-full border border-dashed border-[#E8BC64]/45 animate-astrolabe" />
                    <svg className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="54" fill="rgba(10,28,22,0.7)" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
                      <circle
                        cx="60"
                        cy="60"
                        r="54"
                        fill="none"
                        stroke="#E8BC64"
                        strokeWidth="2.2"
                        strokeDasharray={339.3}
                        strokeDashoffset={
                          339.3 -
                          (Math.min(
                            33,
                            sessionBeads % 33 || (sessionBeads > 0 ? 33 : 0)
                          ) /
                            33) *
                            339.3
                        }
                        className="transition-all duration-200"
                      />
                    </svg>
                    <span className="relative font-display text-5xl text-[#F2ECE0] tabular-nums leading-none">
                      {sessionBeads}
                    </span>
                    <span className="relative font-crest text-[9.5px] tracking-[0.24em] uppercase text-[#E8BC64] mt-2">
                      Tap Stone
                    </span>
                  </motion.button>

                  <div className="mt-7 flex items-center gap-4">
                    <button
                      onClick={() => setSessionBeads(0)}
                      disabled={sessionBeads === 0}
                      className="inline-flex items-center gap-1.5 text-[11px] font-crest tracking-[0.14em] uppercase text-[#849B92] hover:text-[#F2ECE0] disabled:opacity-30 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                    <button
                      onClick={handleSealDhikr}
                      disabled={sessionBeads === 0}
                      className="px-5 py-2.5 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold disabled:opacity-30 cursor-pointer"
                    >
                      Seal into Trunk
                    </button>
                  </div>

                  <p className="text-[12px] text-[#748B82] mt-4 tabular-nums">
                    {dhikrTotalToday} counted today
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </div>
  );
};
