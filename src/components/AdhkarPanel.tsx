import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Moon, RotateCcw, Sparkles, Sun, Sunrise } from 'lucide-react';
import { ADHKAR_COLLECTION } from '../data/botanicalData';
import type { AdhkarPeriod, DailyWorshipLog } from '../types/deed';

interface AdhkarPanelProps {
  initialPeriod: AdhkarPeriod;
  dailyWorship: DailyWorshipLog;
  onTapAdhkar: (adhkarId: string, targetCount: number, period: AdhkarPeriod) => void;
  onResetAdhkarPeriod: (period: AdhkarPeriod) => void;
}

const PERIOD_TABS: {
  id: AdhkarPeriod;
  label: string;
  arabic: string;
  windowNote: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'morning',
    label: 'Morning',
    arabic: 'أذكار الصباح',
    windowNote: 'Recited after waking & Fajr until midday · Complete 22 Hisn al-Muslim Remembrances',
    icon: <Sunrise className="w-3.5 h-3.5" />,
  },
  {
    id: 'evening',
    label: 'Evening',
    arabic: 'أذكار المساء',
    windowNote: 'Recited after Asr or Maghrib · Complete 20 Hisn al-Muslim Remembrances',
    icon: <Moon className="w-3.5 h-3.5" />,
  },
  {
    id: 'after_solat',
    label: 'After Solat',
    arabic: 'أذكار بعد الصلاة',
    windowNote: 'Recited right after the Salam of every obligatory Solat · Complete 6 Remembrances',
    icon: <Sun className="w-3.5 h-3.5" />,
  },
];

export const AdhkarPanel: React.FC<AdhkarPanelProps> = ({
  initialPeriod,
  dailyWorship,
  onTapAdhkar,
  onResetAdhkarPeriod,
}) => {
  const [period, setPeriod] = useState<AdhkarPeriod>(initialPeriod);
  const [periodDir, setPeriodDir] = useState<1 | -1>(1);
  const [showTranslit, setShowTranslit] = useState(true);

  const handleSelectPeriod = (next: AdhkarPeriod) => {
    if (next === period) return;
    const prevIdx = PERIOD_TABS.findIndex((t) => t.id === period);
    const nextIdx = PERIOD_TABS.findIndex((t) => t.id === next);
    setPeriodDir(nextIdx >= prevIdx ? 1 : -1);
    setPeriod(next);
  };

  const activeMeta = PERIOD_TABS.find((t) => t.id === period) || PERIOD_TABS[0];
  const items = ADHKAR_COLLECTION.filter((a) => a.period === period);
  const completedItems = items.filter(
    (item) => (dailyWorship.adhkarCounts[item.id] || 0) >= item.targetCount
  ).length;
  const totalTapsNeeded = items.reduce((s, i) => s + i.targetCount, 0);
  const currentTapsDone = items.reduce(
    (s, i) => s + Math.min(i.targetCount, dailyWorship.adhkarCounts[i.id] || 0),
    0
  );
  const progressPct =
    totalTapsNeeded > 0 ? Math.round((currentTapsDone / totalTapsNeeded) * 100) : 0;
  const isSealed =
    dailyWorship.completedAdhkarPeriods.includes(period) ||
    completedItems === items.length;

  return (
    <div className="space-y-5">
      {/* FLUSH SUB-TABS: MORNING · EVENING · AFTER SOLAT */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10">
        <div className="flex items-center gap-5 text-[12px] overflow-x-auto no-scrollbar">
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => handleSelectPeriod(tab.id)}
                className={`relative pb-2.5 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#F7DF9F] font-medium'
                    : 'text-[#748B82] hover:text-[#F2ECE0]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {active && (
                  <motion.span
                    layoutId="adhkarMainPeriodUnderline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <span className="pb-2.5 font-crest text-[10px] tracking-[0.14em] uppercase text-[#5AD1A4] tabular-nums shrink-0">
          {completedItems}/{items.length}
        </span>
      </div>

      {/* PERIOD HEADER, ARABIC CALLIGRAPHY & PROGRESS BAR */}
      <div className="space-y-3 border-b border-white/10 pb-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-arabic text-[22px] text-[#F7DF9F] leading-none">
            {activeMeta.arabic}
          </p>
          <div className="flex items-center gap-3 text-[10px] font-crest tracking-[0.14em] uppercase">
            <button
              type="button"
              onClick={() => setShowTranslit((v) => !v)}
              className="text-[#8EA49B] hover:text-[#F7DF9F] cursor-pointer"
            >
              {showTranslit ? 'Hide Translit' : 'Show Translit'}
            </button>
            {currentTapsDone > 0 && (
              <button
                type="button"
                onClick={() => onResetAdhkarPeriod(period)}
                className="inline-flex items-center gap-1 text-[#7D948B] hover:text-[#F2ECE0] cursor-pointer"
                title="Reset counters for this set"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <p className="font-editorial italic text-[14.5px] text-[#9EB2A9]">
          {activeMeta.windowNote}
        </p>

        {/* Fine Gold Hairline Progress */}
        <div className="space-y-1">
          <div className="w-full h-[2.5px] bg-white/10 overflow-hidden">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35 }}
              className="h-full bg-gradient-to-r from-[#5AD1A4] to-[#E8BC64]"
            />
          </div>
          <div className="flex items-center justify-between text-[10.5px] text-[#7D948B] tabular-nums">
            <span>Tap any remembrance card to count each recitation</span>
            <span className="text-[#E8BC64]">{progressPct}%</span>
          </div>
        </div>

        {isSealed && (
          <div className="border-l-2 border-[#E8BC64] pl-3.5 py-1 flex items-center gap-2 text-[12px] text-[#F7DF9F]">
            <Sparkles className="w-3.5 h-3.5 text-[#E8BC64] shrink-0" />
            <span>
              {activeMeta.label} Adhkar complete — protective dew illuminates your tree (+20 pts).
            </span>
          </div>
        )}
      </div>

      {/* COMPLETE UNABRIDGED ADHKAR LIST WITH DIRECTIONAL SWIPE */}
      <div className="overflow-x-hidden">
        <AnimatePresence mode="wait" custom={periodDir} initial={false}>
          <motion.div
            key={period}
            custom={periodDir}
            initial={{ x: periodDir * 28, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: periodDir * -28, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="divide-y divide-white/[0.08]"
          >
            {items.map((item) => {
              const count = dailyWorship.adhkarCounts[item.id] || 0;
              const done = count >= item.targetCount;

              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onTapAdhkar(item.id, item.targetCount, item.period)}
                  className={`w-full py-5 text-left space-y-2.5 transition-opacity cursor-pointer group ${
                    done ? 'opacity-65' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-crest text-[9.5px] tracking-[0.16em] uppercase text-[#E8BC64]">
                      {item.title}
                    </span>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 border font-crest text-[10px] tracking-[0.14em] tabular-nums transition-colors ${
                        done
                          ? 'border-[#5AD1A4]/70 bg-[#5AD1A4]/15 text-[#5AD1A4]'
                          : 'border-[#E8BC64]/50 text-[#F7DF9F] group-hover:bg-[#E8BC64] group-hover:text-[#06120F]'
                      }`}
                    >
                      {done ? (
                        <>
                          <Check className="w-3 h-3" /> Done
                        </>
                      ) : (
                        `${count} / ${item.targetCount} Tap`
                      )}
                    </span>
                  </div>

                  <p
                    dir="rtl"
                    className="font-arabic text-[22px] text-[#F7DF9F] text-right leading-[2.15]"
                  >
                    {item.arabic}
                  </p>

                  {showTranslit && (
                    <p className="text-[12px] text-[#9EB2A9] leading-relaxed">
                      {item.transliteration}
                    </p>
                  )}

                  <p className="font-editorial italic text-[15px] text-[#DCE6E0]/92 leading-relaxed">
                    “{item.translation}”
                  </p>

                  <p className="text-[10.5px] text-[#6D857C]">{item.virtue}</p>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
