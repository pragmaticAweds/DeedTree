import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TREE_SPECIES } from '../data/botanicalData';
import type {
  ActiveRitualBurst,
  DeedEntry,
  PillarId,
  SkyMode,
  TreeSpeciesId,
} from '../types/deed';
import type { RitualTab } from './ActionDrawer';

interface LivingDeedTreeProps {
  speciesId: TreeSpeciesId;
  stageLevel: number; // 1 to 5
  skyMode: SkyMode;
  needsFirstDrop?: boolean;
  deeds: DeedEntry[];
  dhikrTotalToday: number;
  activeBurst: ActiveRitualBurst | null;
  selectedDeedId: string | null;
  onSelectDeed: (deed: DeedEntry) => void;
  onOpenRitual: (tab: RitualTab) => void;
}

const CANOPY_ORBS = [
  { x: 44, y: 34 },
  { x: 56, y: 33 },
  { x: 39, y: 45 },
  { x: 61, y: 44 },
  { x: 50, y: 27 },
];

const ROOT_ORBS = [
  { x: 45, y: 79 },
  { x: 55, y: 80 },
  { x: 50, y: 85 },
];

const FIREFLIES = [
  { left: '19%', top: '34%', delay: '0s', size: 3.5 },
  { left: '78%', top: '28%', delay: '1.7s', size: 3 },
  { left: '30%', top: '58%', delay: '3.2s', size: 2.5 },
  { left: '70%', top: '54%', delay: '4.4s', size: 3.5 },
  { left: '49%', top: '18%', delay: '1.1s', size: 2.5 },
  { left: '62%', top: '66%', delay: '5.1s', size: 3 },
  { left: '26%', top: '22%', delay: '2.5s', size: 2.5 },
  { left: '84%', top: '46%', delay: '3.9s', size: 3 },
];

const SKY_FILTERS: Record<SkyMode, string> = {
  isha: 'brightness(0.96) saturate(1.06) contrast(1.04)',
  fajr: 'brightness(1.06) saturate(0.94) hue-rotate(-10deg) contrast(1.02)',
  sunlit: 'brightness(1.16) saturate(1.12) contrast(1.02)',
  asr: 'brightness(1.05) saturate(1.14) sepia(0.18) contrast(1.04)',
};

export const LivingDeedTree: React.FC<LivingDeedTreeProps> = ({
  speciesId,
  stageLevel,
  skyMode,
  needsFirstDrop = false,
  deeds,
  dhikrTotalToday,
  activeBurst,
  selectedDeedId,
  onSelectDeed,
  onOpenRitual,
}) => {
  const species = TREE_SPECIES[speciesId];
  const clampedStage = Math.min(5, Math.max(1, stageLevel));
  const artworkSrc = `/trees/stage-${clampedStage}.jpg`;
  const activeFilter = needsFirstDrop
    ? 'brightness(0.74) saturate(0.68) hue-rotate(8deg) contrast(1.04)'
    : SKY_FILTERS[skyMode];

  const grouped = useMemo(() => {
    const map: Record<PillarId, DeedEntry[]> = {
      roots: [],
      trunk: [],
      leaves: [],
      blossoms: [],
    };
    deeds.forEach((d) => map[d.pillar].push(d));
    return map;
  }, [deeds]);

  const secretDeedsCount = useMemo(
    () => deeds.filter((d) => d.isSecret).length,
    [deeds]
  );

  const canopyDeeds = useMemo(() => {
    const big = deeds.filter((d) => d.impact === 'big');
    const rest = deeds.filter((d) => d.pillar !== 'roots' && d.impact !== 'big');
    return [...big, ...rest].slice(0, clampedStage <= 2 ? 2 : 5);
  }, [deeds, clampedStage]);

  const rootDeeds = useMemo(
    () => grouped.roots.slice(0, Math.min(ROOT_ORBS.length, clampedStage)),
    [grouped.roots, clampedStage]
  );

  const renderInteractiveOrbs = (isCompact: boolean) => (
    <div className="absolute inset-0 z-10 pointer-events-none">
      {canopyDeeds.map((deed, idx) => {
        const anchor = CANOPY_ORBS[idx];
        if (!anchor) return null;
        const isSelected = selectedDeedId === deed.id;
        const isGolden = deed.impact === 'big' || deed.isSecret;

        return (
          <button
            key={`orb-c-${isCompact ? 'm' : 'd'}-${deed.id}`}
            onClick={() => onSelectDeed(deed)}
            title={`Recall deed: ${deed.title}`}
            style={{
              left: `${anchor.x}%`,
              top: `${isCompact ? Math.min(54, anchor.y + 4) : anchor.y}%`,
            }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-2.5 cursor-pointer group focus:outline-none"
          >
            <span className="relative flex items-center justify-center">
              <span
                className={`absolute w-6 h-6 rounded-full border animate-waypoint-ring ${
                  isGolden ? 'border-[#F7DF9F]/60' : 'border-[#5AD1A4]/50'
                }`}
              />
              <span
                className={`block rounded-full transition-transform duration-300 ${
                  isSelected ? 'w-3.5 h-3.5 scale-125' : 'w-2.5 h-2.5 group-hover:scale-150'
                } ${isGolden ? 'bg-[#F7DF9F]' : 'bg-[#5AD1A4]'}`}
                style={{
                  boxShadow: isGolden
                    ? '0 0 16px 4px rgba(232, 188, 100, 0.85)'
                    : '0 0 14px 3px rgba(90, 209, 164, 0.75)',
                }}
              />
            </span>
          </button>
        );
      })}

      {rootDeeds.map((deed, idx) => {
        const anchor = ROOT_ORBS[idx];
        if (!anchor) return null;
        const isSelected = selectedDeedId === deed.id;

        return (
          <button
            key={`orb-r-${isCompact ? 'm' : 'd'}-${deed.id}`}
            onClick={() => onSelectDeed(deed)}
            title={`Recall Sadaqah root: ${deed.title}`}
            style={{
              left: `${anchor.x}%`,
              top: `${isCompact ? Math.min(84, anchor.y - 2) : anchor.y}%`,
            }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-2.5 cursor-pointer group focus:outline-none"
          >
            <span
              className={`block rounded-full bg-[#F7DF9F] transition-transform duration-300 ${
                isSelected ? 'w-3.5 h-3.5 scale-125' : 'w-2.5 h-2.5 group-hover:scale-150'
              }`}
              style={{ boxShadow: '0 0 16px 4px rgba(232, 188, 100, 0.85)' }}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#06120F]">
      {/* MOBILE / TABLET DEDICATED CENTER STAGE (Bounded cleanly between Niyyah + Check-In top and Ritual Dock bottom — ZERO overlap!) */}
      <div className="lg:hidden absolute inset-x-0 top-[136px] bottom-[164px] flex items-center justify-center overflow-hidden">
        <div className="relative w-full h-full max-w-[540px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`mob-${artworkSrc}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <img
                src={artworkSrc}
                alt={`Your living ${species.name} DeedTree at Stage ${clampedStage}`}
                className="w-full h-full object-cover object-[50%_54%] animate-grove-breathe transition-[filter] duration-1000"
                style={{ filter: activeFilter }}
              />
            </motion.div>
          </AnimatePresence>

          {/* Soft Midnight Emerald Feathering so the forest melts seamlessly into top & bottom sanctuary margins */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `
                linear-gradient(180deg, #06120F 0%, rgba(6, 18, 15, 0.35) 11%, transparent 26%, transparent 74%, rgba(6, 18, 15, 0.45) 88%, #06120F 100%),
                radial-gradient(ellipse 80% 78% at 50% 50%, transparent 48%, rgba(6, 18, 15, 0.72) 100%)
              `,
            }}
          />

          {renderInteractiveOrbs(true)}
        </div>
      </div>

      {/* DESKTOP FULL-BLEED CINEMATIC FOREST ARTWORK (100% preserved) */}
      <div className="hidden lg:block absolute inset-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`desk-${artworkSrc}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              src={artworkSrc}
              alt={`Your living ${species.name} DeedTree at Stage ${clampedStage}`}
              className="w-full h-full object-cover object-center animate-grove-breathe transition-[filter] duration-1000"
              style={{ filter: activeFilter }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Cinematic Edge Darkness for Typography Legibility (No Boxes Needed!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 68% 66% at 50% 48%, transparent 32%, rgba(6, 18, 15, 0.52) 78%, rgba(6, 18, 15, 0.88) 100%),
              linear-gradient(180deg, rgba(6, 18, 15, 0.72) 0%, transparent 22%, transparent 72%, rgba(6, 18, 15, 0.92) 100%)
            `,
          }}
        />

        {renderInteractiveOrbs(false)}
      </div>

      {/* Gentle Twilight Mist before Today's First Drop (Dissolves into Warm Gold on 1st Deed!) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
          needsFirstDrop ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(10, 28, 34, 0.24) 0%, rgba(6, 18, 22, 0.56) 100%)',
        }}
      />

      {/* Soft Sadaqah Sirr Golden Illumination when user has Secret Deeds & Tree is Awakened */}
      {secretDeedsCount > 0 && !needsFirstDrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(232, 188, 100, 0.14) 0%, rgba(232, 188, 100, 0.03) 34%, transparent 62%)',
          }}
        />
      )}

      {/* Drifting Forest Fireflies */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FIREFLIES.map((f, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#F7DF9F] animate-firefly"
            style={{
              left: f.left,
              top: f.top,
              width: f.size,
              height: f.size,
              animationDelay: f.delay,
              boxShadow: '0 0 12px 2px rgba(232, 188, 100, 0.75)',
            }}
          />
        ))}
      </div>

      {/* BESPOKE ANATOMICAL CONSTELLATION WAYPOINTS (Desktop Spatial Anchors — Zero Rail Collision!) */}
      <div className="hidden lg:block absolute inset-0 z-20 pointer-events-none">
        {/* 01 — ROOTS (LaunchGood Sadaqah) */}
        <button
          onClick={() => onOpenRitual('give')}
          style={{ left: 'clamp(204px, 17.5vw, 272px)', top: '69%' }}
          className="pointer-events-auto absolute -translate-y-1/2 group flex items-center gap-3.5 xl:gap-4 text-right cursor-pointer focus:outline-none"
        >
          <div>
            <span className="block text-[9.5px] xl:text-[10px] font-crest tracking-[0.24em] text-[#E8BC64]/80 group-hover:text-[#F7DF9F] transition-colors">
              01 · LAUNCHGOOD
            </span>
            <span className="block font-display text-[20px] xl:text-[23px] leading-tight text-[#F2ECE0] group-hover:text-[#F7DF9F] transition-colors">
              Water the Roots
            </span>
            <span className="block font-editorial italic text-[13.5px] xl:text-[14px] text-[#9EB2A9]">
              {grouped.roots.length} charitable roots anchored
            </span>
          </div>
          <span className="flex items-center">
            <span className="w-8 xl:w-12 h-px bg-gradient-to-r from-[#E8BC64]/20 to-[#E8BC64]/85 group-hover:w-14 xl:group-hover:w-16 transition-all duration-300" />
            <span className="w-2.5 h-2.5 rounded-full border border-[#F7DF9F] bg-[#E8BC64]/40 group-hover:bg-[#F7DF9F] transition-colors" />
          </span>
        </button>

        {/* 02 — TRUNK (Dhikr & Quiet Presence) — Elevated cleanly above left Chapter Rail */}
        <button
          onClick={() => onOpenRitual('presence')}
          style={{ left: 'clamp(204px, 16.5vw, 256px)', top: '31%' }}
          className="pointer-events-auto absolute -translate-y-1/2 group flex items-center gap-3.5 xl:gap-4 text-right cursor-pointer focus:outline-none"
        >
          <div>
            <span className="block text-[9.5px] xl:text-[10px] font-crest tracking-[0.24em] text-[#5AD1A4]/80 group-hover:text-[#F7DF9F] transition-colors">
              02 · DHIKR TASBIH
            </span>
            <span className="block font-display text-[20px] xl:text-[23px] leading-tight text-[#F2ECE0] group-hover:text-[#F7DF9F] transition-colors">
              Quiet Presence
            </span>
            <span className="block font-editorial italic text-[13.5px] xl:text-[14px] text-[#9EB2A9] tabular-nums">
              {dhikrTotalToday} remembrances today
            </span>
          </div>
          <span className="flex items-center">
            <span className="w-9 xl:w-14 h-px bg-gradient-to-r from-[#5AD1A4]/20 to-[#5AD1A4]/85 group-hover:w-14 xl:group-hover:w-20 transition-all duration-300" />
            <span className="w-2.5 h-2.5 rounded-full border border-[#5AD1A4] bg-[#5AD1A4]/35 group-hover:bg-[#5AD1A4] transition-colors" />
          </span>
        </button>

        {/* 03 — CANOPY (Quran & Tadabbur) */}
        <button
          onClick={() => onOpenRitual('quran')}
          style={{ right: 'clamp(28px, 8vw, 145px)', top: '32%' }}
          className="pointer-events-auto absolute -translate-y-1/2 group flex items-center gap-3.5 xl:gap-4 text-left cursor-pointer focus:outline-none"
        >
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full border border-[#F7DF9F] bg-[#E8BC64]/35 group-hover:bg-[#F7DF9F] transition-colors" />
            <span className="w-9 xl:w-14 h-px bg-gradient-to-l from-[#E8BC64]/20 to-[#E8BC64]/85 group-hover:w-14 xl:group-hover:w-20 transition-all duration-300" />
          </span>
          <div>
            <span className="block text-[9.5px] xl:text-[10px] font-crest tracking-[0.24em] text-[#E8BC64]/80 group-hover:text-[#F7DF9F] transition-colors">
              03 · QURAN TADABBUR
            </span>
            <span className="block font-display text-[20px] xl:text-[23px] leading-tight text-[#F2ECE0] group-hover:text-[#F7DF9F] transition-colors">
              Illuminate Leaves
            </span>
            <span className="block font-editorial italic text-[13.5px] xl:text-[14px] text-[#9EB2A9]">
              Daily verse &amp; living action
            </span>
          </div>
        </button>

        {/* 04 — LANTERN FRUIT (Daily Deeds & Kindness) */}
        <button
          onClick={() => onOpenRitual('plant')}
          style={{ right: 'clamp(28px, 7vw, 130px)', top: '63%' }}
          className="pointer-events-auto absolute -translate-y-1/2 group flex items-center gap-3.5 xl:gap-4 text-left cursor-pointer focus:outline-none"
        >
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full border border-[#5AD1A4] bg-[#5AD1A4]/35 group-hover:bg-[#5AD1A4] transition-colors" />
            <span className="w-8 xl:w-12 h-px bg-gradient-to-l from-[#5AD1A4]/20 to-[#5AD1A4]/85 group-hover:w-14 xl:group-hover:w-16 transition-all duration-300" />
          </span>
          <div>
            <span className="block text-[9.5px] xl:text-[10px] font-crest tracking-[0.24em] text-[#5AD1A4]/80 group-hover:text-[#F7DF9F] transition-colors">
              04 · DAILY DEEDS
            </span>
            <span className="block font-display text-[20px] xl:text-[23px] leading-tight text-[#F2ECE0] group-hover:text-[#F7DF9F] transition-colors">
              Harvest Kindness
            </span>
            <span className="block font-editorial italic text-[13.5px] xl:text-[14px] text-[#9EB2A9]">
              {deeds.length} living deeds rooted
            </span>
          </div>
        </button>
      </div>

      {/* LIVE PLANTING / WATERING BURST CHOREOGRAPHY */}
      <AnimatePresence>
        {activeBurst && (
          <motion.div
            key={activeBurst.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.2, opacity: 0.85 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="w-64 h-64 rounded-full border"
              style={{
                borderColor: activeBurst.isSecret ? '#F7DF9F' : '#5AD1A4',
                boxShadow: activeBurst.isSecret
                  ? '0 0 80px rgba(232, 188, 100, 0.5)'
                  : '0 0 60px rgba(90, 209, 164, 0.4)',
              }}
            />
            {activeBurst.pillar === 'roots' && (
              <div className="absolute inset-0 overflow-hidden">
                {[28, 38, 46, 54, 62, 72].map((pct, i) => (
                  <motion.span
                    key={pct}
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 460, opacity: [0, 0.9, 0] }}
                    transition={{ duration: 1.15, delay: i * 0.08, ease: 'easeIn' }}
                    style={{ left: `${pct}%`, top: '12%' }}
                    className="absolute w-[1.5px] h-14 bg-gradient-to-b from-transparent via-[#F7DF9F] to-[#5AD1A4]"
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
