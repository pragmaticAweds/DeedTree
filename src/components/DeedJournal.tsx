import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Plus, Shield } from 'lucide-react';
import { DEED_IMPACT_META } from '../data/botanicalData';
import type { DeedCategory, DeedEntry, HijriDateParts } from '../types/deed';
import { getHijriMonthDisplay, getHijriPartsFromIntl } from '../utils/prayerTimes';

interface DeedJournalProps {
  deeds: DeedEntry[];
  istiqamahDays: number;
  dewdropsCollected: number;
  graceDaysAvailable: number;
  hijriDate?: HijriDateParts;
  onForgeMercyShield: () => void;
  onOpenLogModal: (defaultCategory?: DeedCategory) => void;
}

const CATEGORIES: (DeedCategory | 'All' | 'Secret')[] = [
  'All',
  'Secret',
  'Charity',
  'Kindness',
  'Family',
  'Community',
  'Worship',
];

function getDateGroupLabel(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfItem.getTime()) / (1000 * 60 * 60 * 24)
  );

  const formatted = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  if (diffDays === 0) return `Today — ${formatted}`;
  if (diffDays === 1) return `Yesterday — ${formatted}`;
  return formatted;
}

export const DeedJournal: React.FC<DeedJournalProps> = ({
  deeds,
  istiqamahDays,
  dewdropsCollected,
  graceDaysAvailable,
  hijriDate,
  onForgeMercyShield,
  onOpenLogModal,
}) => {
  const [filter, setFilter] = useState<DeedCategory | 'All' | 'Secret'>('All');
  const [filterDir, setFilterDir] = useState<1 | -1>(1);
  const [friendPreview, setFriendPreview] = useState(false);

  const hijriMonth = useMemo(() => getHijriMonthDisplay(hijriDate), [hijriDate]);

  // Map real deeds into active days of the current Hijri month
  const illuminatedDays = useMemo(() => {
    const set = new Set<number>();
    deeds.forEach((d) => {
      const h = getHijriPartsFromIntl(new Date(d.timestamp));
      if (h.month === hijriMonth.month && h.year === hijriMonth.year) {
        set.add(h.day);
      }
    });
    // Also reflect consecutive streak days ending today if within this lunar month
    if (deeds.length > 0 && istiqamahDays > 1) {
      for (let offset = 0; offset < Math.min(istiqamahDays, hijriMonth.day); offset++) {
        const dNum = hijriMonth.day - offset;
        if (dNum >= 1) set.add(dNum);
      }
    }
    return set;
  }, [deeds, hijriMonth.month, hijriMonth.year, hijriMonth.day, istiqamahDays]);

  const handleSelectFilter = (next: DeedCategory | 'All' | 'Secret') => {
    const prevIdx = CATEGORIES.indexOf(filter);
    const nextIdx = CATEGORIES.indexOf(next);
    setFilterDir(nextIdx >= prevIdx ? 1 : -1);
    setFilter(next);
  };

  const secretCount = useMemo(
    () => deeds.filter((d) => d.isSecret).length,
    [deeds]
  );

  const filteredDeeds = useMemo(() => {
    if (filter === 'All') return deeds;
    if (filter === 'Secret') return deeds.filter((d) => d.isSecret);
    return deeds.filter((d) => d.category === filter);
  }, [deeds, filter]);

  const groupedByDate = useMemo(() => {
    const groups: { dateKey: string; label: string; items: DeedEntry[] }[] = [];
    const indexMap = new Map<string, number>();

    filteredDeeds.forEach((deed) => {
      const d = new Date(deed.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const existingIdx = indexMap.get(key);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(deed);
      } else {
        indexMap.set(key, groups.length);
        groups.push({
          dateKey: key,
          label: getDateGroupLabel(deed.timestamp),
          items: [deed],
        });
      }
    });

    return groups;
  }, [filteredDeeds]);

  return (
    <div className="h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#06120F] relative pt-24 pb-28 lg:pb-16 px-5 sm:px-12 lg:pl-52 lg:pr-16">
      {/* Subtle Background Forest Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 75% 20%, rgba(28, 92, 72, 0.45) 0%, transparent 70%), radial-gradient(ellipse 45% 45% at 20% 70%, rgba(232, 188, 100, 0.14) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-3xl space-y-12">
        {/* Editorial Chapter Opening (No Card Box!) */}
        <header className="space-y-4">
          <p className="font-crest text-[10.5px] tracking-[0.3em] uppercase text-[#E8BC64]">
            Chapter II · Illuminated Chronicle
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl sm:text-6xl font-normal text-[#F2ECE0] leading-none">
                Deed Journal
              </h1>
              <p className="font-editorial italic text-[18px] text-[#9EB2A9] mt-2.5">
                {deeds.length} acts rooted · {secretCount} held in secret · {dewdropsCollected} wisdom dewdrops
              </p>
            </div>

            <button
              onClick={() => onOpenLogModal()}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 border border-[#E8BC64]/65 hover:bg-[#E8BC64] text-[#F7DF9F] hover:text-[#06120F] font-crest text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Plant a Deed
            </button>
          </div>
        </header>

        {/* LIVE HIJRI LUNAR MONTH ILLUMINATED CONSTELLATION (Automatically adapts: Rajab, Sha'ban, Ramadan, Dhul Hijjah, etc.) */}
        <section className="space-y-4 py-6 border-t border-b border-white/10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <p className="font-crest text-[10px] tracking-[0.26em] uppercase text-[#E8BC64]">
                {hijriMonth.meta.name}
                {hijriMonth.meta.isSacred ? ' Sacred' : ''} Meadow · Day {hijriMonth.day} of{' '}
                {hijriMonth.daysInMonth} ({hijriMonth.year} AH)
              </p>
              <span className="font-arabic text-[16px] text-[#F7DF9F]/90 leading-none">
                {hijriMonth.meta.arabic}
              </span>
            </div>
            <span className="font-editorial italic text-[14.5px] text-[#8EA49B]">
              {hijriMonth.meta.seasonNote}
            </span>
          </div>

          <div className="grid grid-cols-10 sm:grid-cols-15 gap-y-3 gap-x-2 pt-1">
            {Array.from({ length: hijriMonth.daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const isToday = dayNum === hijriMonth.day;
              const isCompleted = illuminatedDays.has(dayNum);
              const isSpecial = hijriMonth.meta.specialDays.includes(dayNum);
              const specialText = isSpecial ? hijriMonth.meta.specialLabel(dayNum) : null;

              return (
                <div
                  key={dayNum}
                  title={`${dayNum} ${hijriMonth.meta.name} ${hijriMonth.year} AH${
                    isToday ? ' · Today' : ''
                  }${specialText ? ` · ${specialText}` : ''}${
                    isCompleted ? ' · Illuminated' : ''
                  }`}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      isToday
                        ? 'bg-[#F7DF9F] ring-4 ring-[#E8BC64]/30 shadow-[0_0_14px_3px_rgba(232,188,100,0.9)]'
                        : isCompleted
                        ? 'bg-[#E8BC64] shadow-[0_0_8px_rgba(232,188,100,0.5)]'
                        : isSpecial
                        ? 'border border-[#E8BC64]/65 rotate-45 rounded-[1px]'
                        : 'border border-white/20'
                    }`}
                  />
                  <span
                    className={`text-[9.5px] tabular-nums ${
                      isToday
                        ? 'text-[#F7DF9F] font-semibold'
                        : isCompleted
                        ? 'text-[#9EB2A9]'
                        : isSpecial
                        ? 'text-[#E8BC64]/75'
                        : 'text-[#556B63]'
                    }`}
                  >
                    {dayNum}
                  </span>
                </div>
              );
            })}
          </div>

          {/* MERCY DEWDROP SHIELD (Istiqamah Grace — Real Retention Power for Dewdrops!) */}
          <div className="pt-4 mt-2 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <Shield className="w-4 h-4 text-[#5AD1A4] shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-[12.5px]">
                <span className="text-[#F2ECE0] font-medium">
                  Mercy Dewdrop Shields: {graceDaysAvailable} Active
                </span>
                <span className="text-[#8EA49B]">
                  {' '}
                  · Automatically shelters your streak if life gets heavy — zero guilt.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onForgeMercyShield}
              disabled={dewdropsCollected < 3}
              className="self-start sm:self-auto shrink-0 px-3.5 py-1.5 border border-[#5AD1A4]/55 hover:bg-[#5AD1A4] text-[#5AD1A4] hover:text-[#06120F] disabled:opacity-35 font-crest text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
            >
              {dewdropsCollected >= 3
                ? 'Forge Shield (3 Dewdrops)'
                : `${dewdropsCollected}/3 Dewdrops for Shield`}
            </button>
          </div>
        </section>

        {/* Whisper Typographic Filter & Friend View Switch (Flush Sliding Gold Underline) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:border-b sm:border-white/10">
          <div className="flex items-center gap-x-5 text-[12.5px] overflow-x-auto no-scrollbar border-b border-white/10 sm:border-b-0">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleSelectFilter(cat)}
                  className={`relative inline-flex items-center gap-1.5 pb-3 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-[#F7DF9F] font-medium'
                      : 'text-[#7D948B] hover:text-[#F2ECE0]'
                  }`}
                >
                  {cat === 'Secret' && <Lock className="w-3 h-3 text-[#E8BC64]" />}
                  {cat}
                  {active && (
                    <motion.span
                      layoutId="journalFilterUnderline"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setFriendPreview((v) => !v)}
            className={`inline-flex items-center gap-1.5 pb-1 sm:pb-3 text-[11px] font-crest tracking-[0.12em] uppercase cursor-pointer self-start sm:self-auto whitespace-nowrap transition-colors ${
              friendPreview
                ? 'text-[#F7DF9F]'
                : 'text-[#849B92] hover:text-[#F2ECE0]'
            }`}
          >
            {friendPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {friendPreview ? 'Friend View Active' : 'Preview Friend View'}
          </button>
        </div>

        {/* LUMINOUS VERTICAL BOTANICAL TIMELINE STEM WITH DIRECTIONAL SWIPE */}
        <div className="overflow-x-hidden">
          <AnimatePresence mode="wait" custom={filterDir} initial={false}>
            <motion.div
              key={filter}
              custom={filterDir}
              initial={{ x: filterDir * 28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: filterDir * -28, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
        {groupedByDate.length === 0 ? (
          <div className="py-16 space-y-3">
            <p className="font-display text-3xl text-[#F2ECE0]">
              This branch is still waiting for light.
            </p>
            <p className="font-editorial italic text-[17px] text-[#849B92]">
              No deeds recorded under this filter yet.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByDate.map((group) => (
              <section key={group.dateKey} className="space-y-6">
                <h2 className="font-display text-[26px] text-[#E8BC64] font-normal">
                  {group.label}
                </h2>

                {/* Vertical Glowing Botanical Stem (Dedicated Rail Column — Zero Magic Offsets, Zero Dangling Ends) */}
                <div className="space-y-0">
                  {group.items.map((deed, idx) => {
                    const impactMeta = DEED_IMPACT_META[deed.impact] || DEED_IMPACT_META.medium;
                    const timeLabel = new Date(deed.timestamp).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    });
                    const masked = Boolean(deed.isSecret && friendPreview);
                    const isFirst = idx === 0;
                    const isLast = idx === group.items.length - 1;

                    return (
                      <article
                        key={deed.id}
                        className="grid grid-cols-[24px_1fr] gap-x-4 sm:gap-x-6 group"
                      >
                        {/* Dedicated Centered Botanical Stem & Glowing Pearl */}
                        <div className="relative flex flex-col items-center">
                          {/* Upper stem segment (hidden on first item so no line pokes above the top dot) */}
                          <span
                            aria-hidden="true"
                            className={`w-px h-2 ${
                              isFirst ? 'bg-transparent' : 'bg-[#E8BC64]/30'
                            }`}
                          />
                          {/* Glowing Botanical Node sitting cleanly ON TOP of the stem */}
                          <span
                            className={`relative z-10 shrink-0 w-2.5 h-2.5 rounded-full transition-transform group-hover:scale-125 ${
                              deed.isSecret || deed.impact === 'big'
                                ? 'bg-[#F7DF9F] shadow-[0_0_14px_3px_rgba(232,188,100,0.75)]'
                                : 'bg-[#5AD1A4] shadow-[0_0_12px_2px_rgba(90,209,164,0.6)]'
                            }`}
                          />
                          {/* Lower stem segment connecting cleanly to the next node (hidden on last item) */}
                          {!isLast && (
                            <span
                              aria-hidden="true"
                              className="w-px flex-1 bg-[#E8BC64]/30"
                            />
                          )}
                        </div>

                        <div
                          className={`flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-7 ${
                            isLast ? '' : 'mb-1 border-b border-white/[0.06]'
                          }`}
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-crest tracking-[0.18em] uppercase text-[#7E968D]">
                              <span className="text-[#5AD1A4]">{deed.category}</span>
                              <span>·</span>
                              <span>{impactMeta.shortLabel}</span>
                              {deed.isSecret && (
                                <span className="inline-flex items-center gap-1 text-[#E8BC64]">
                                  · <Lock className="w-2.5 h-2.5" /> Sadaqah Sirr
                                </span>
                              )}
                            </div>

                            <div className="flex items-baseline gap-2.5">
                              {deed.isSecret && (
                                <Lock
                                  className="w-3.5 h-3.5 text-[#E8BC64] shrink-0 translate-y-0.5"
                                  aria-label="Secret Deed"
                                />
                              )}
                              <h3
                                className={`font-display text-[26px] sm:text-[29px] leading-snug font-normal ${
                                  masked ? 'italic text-[#E8BC64]' : 'text-[#F2ECE0]'
                                }`}
                              >
                                {masked
                                  ? 'Nurture in secret ✨ (hidden from friends)'
                                  : deed.title}
                              </h3>
                            </div>

                            {deed.note && !masked && (
                              <p className="font-editorial italic text-[16.5px] text-[#9EB2A9] leading-relaxed">
                                “{deed.note}”
                              </p>
                            )}
                          </div>

                          <div className="flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5 shrink-0 text-[12px] tabular-nums">
                            <span className="text-[#E8BC64]">+{deed.growthPoints} pts</span>
                            <span className="text-[#748B82]">{timeLabel}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
