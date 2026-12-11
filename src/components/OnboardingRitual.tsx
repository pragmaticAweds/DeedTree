import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SKY_THEMES } from '../data/botanicalData';
import type { SkyMode } from '../types/deed';

interface OnboardingRitualProps {
  initialName: string;
  initialSkyMode: SkyMode;
  initialNiyyah: string;
  initialDedication: string;
  isSubmitting?: boolean;
  onLogin: (data: {
    identifier: string;
    keeperName: string;
    skyMode: SkyMode;
    dailyNiyyah: string;
    dedication: string;
  }) => Promise<void>;
  onContinueAsGuest: (data: {
    skyMode: SkyMode;
    dailyNiyyah: string;
    dedication: string;
  }) => Promise<void>;
}

const ATMOSPHERE_FILTERS: Record<SkyMode, string> = {
  isha: 'brightness(0.95) saturate(1.06)',
  fajr: 'brightness(1.08) saturate(0.95) hue-rotate(-10deg)',
  sunlit: 'brightness(1.18) saturate(1.12)',
  asr: 'brightness(1.06) saturate(1.14) sepia(0.18)',
};

const SKY_ORDER: SkyMode[] = ['isha', 'fajr', 'sunlit', 'asr'];

export const OnboardingRitual: React.FC<OnboardingRitualProps> = ({
  initialName,
  initialSkyMode,
  initialNiyyah,
  initialDedication,
  isSubmitting = false,
  onLogin,
  onContinueAsGuest,
}) => {
  const [identifier, setIdentifier] = useState(
    initialName && initialName !== 'Traveler' ? initialName : ''
  );
  const [skyMode, setSkyMode] = useState<SkyMode>(initialSkyMode || 'isha');
  const [niyyah, setNiyyah] = useState(initialNiyyah);
  const [dedication, setDedication] = useState(initialDedication);
  const [showSignIn, setShowSignIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (trimmed.length < 2) {
      setError('Enter an email or username, or enter immediately as a guest.');
      return;
    }
    setError(null);
    const derivedName = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
    const niceName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);

    await onLogin({
      identifier: trimmed,
      keeperName: niceName,
      skyMode,
      dailyNiyyah:
        niyyah.trim() || 'To plant one sincere act of mercy and steadiness each day.',
      dedication: dedication.trim() || 'In honor of my parents & loved ones',
    });
  };

  const handleGuestClick = async () => {
    setError(null);
    await onContinueAsGuest({
      skyMode,
      dailyNiyyah:
        niyyah.trim() || 'To plant one sincere act of mercy and steadiness each day.',
      dedication: dedication.trim() || 'In honor of my parents & loved ones',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#06120F] h-[100dvh] overflow-y-auto overscroll-contain flex flex-col justify-between">
      {/* FULL-BLEED CINEMATIC BLESSED OLIVE TREE RESPONDING LIVE TO ATMOSPHERE */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <img
          src="/trees/stage-5.jpg"
          alt=""
          className="w-full h-full object-cover object-center animate-grove-breathe opacity-78 transition-[filter] duration-700"
          style={{ filter: ATMOSPHERE_FILTERS[skyMode] }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,18,15,0.78) 0%, rgba(6,18,15,0.2) 38%, rgba(6,18,15,0.68) 72%, rgba(6,18,15,0.96) 100%)',
          }}
        />
      </div>

      {/* TOP FLOATING CALLIGRAPHY & TITLE */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 pt-10 sm:pt-12 px-6 text-center max-w-2xl mx-auto space-y-2.5"
      >
        <p className="font-crest text-[11px] tracking-[0.34em] uppercase text-[#E8BC64]">
          DeedTree · The Blessed Olive Sanctuary
        </p>
        <p
          dir="rtl"
          className="font-arabic text-2xl sm:text-[30px] text-[#F7DF9F] drop-shadow-[0_2px_18px_rgba(232,188,100,0.3)]"
        >
          كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ أَصْلُهَا ثَابِتٌ وَفَرْعُهَا فِي السَّمَاءِ
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-normal text-[#F2ECE0] leading-[1.03]">
          Every sincere deed illuminates one living tree.
        </h1>
      </motion.header>

      {/* LOWER CLEARING: LIVE ATMOSPHERE SELECTOR & ENTRY RITUAL */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="relative z-10 pb-10 sm:pb-12 pt-16 px-6 max-w-2xl w-full mx-auto space-y-6 text-center"
      >
        {/* Tree Dedication (Sadaqah Jariyah Tribute) */}
        <div className="max-w-md mx-auto space-y-1">
          <label className="block font-crest text-[9.5px] tracking-[0.26em] uppercase text-[#E8BC64]/85">
            Dedicate Your Tree (Sadaqah Jariyah)
          </label>
          <input
            type="text"
            value={dedication}
            onChange={(e) => setDedication(e.target.value)}
            placeholder="In honor of my parents & loved ones…"
            className="w-full text-center bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-1.5 font-editorial italic text-[16px] text-[#F2ECE0] placeholder:text-[#6D857C] focus:outline-none"
          />
        </div>

        {/* Real Living Atmosphere Selector (Visibly transforms the forest right now!) */}
        <div className="space-y-2">
          <p className="font-crest text-[9.5px] tracking-[0.26em] uppercase text-[#8EA49B]">
            Sanctuary Light
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] border-b border-white/15">
            {SKY_ORDER.map((id) => {
              const theme = SKY_THEMES[id];
              const active = skyMode === id;
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => setSkyMode(id)}
                  className={`relative pb-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#F7DF9F] font-medium'
                      : 'text-[#96ABA2] hover:text-[#F2ECE0]'
                  }`}
                >
                  {theme.label}
                  {active && (
                    <motion.span
                      layoutId="onboardingSkyUnderline"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary 1-Click Guest Entry + Toggleable Persistent Sign-In */}
        {!showSignIn ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGuestClick}
              className="group relative px-8 py-3.5 border border-[#E8BC64] bg-[#E8BC64]/15 hover:bg-[#E8BC64] text-[#F7DF9F] hover:text-[#06120F] font-crest text-[12px] tracking-[0.18em] uppercase transition-all duration-300 inline-flex items-center gap-3 cursor-pointer"
            >
              <span>
                {isSubmitting ? 'Entering Grove…' : 'Continue as Guest (Instant Demo)'}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => setShowSignIn(true)}
              className="px-5 py-3.5 text-[12.5px] tracking-[0.12em] uppercase text-[#C4D3CC] hover:text-[#F7DF9F] border-b border-white/20 hover:border-[#E8BC64] transition-colors cursor-pointer"
            >
              Sign In with Email / Username
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleAccountSubmit}
            className="max-w-lg mx-auto space-y-4 bg-[#071511]/88 backdrop-blur-xl border border-[#E8BC64]/25 p-6 text-left"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                  Email or Username
                </label>
                <input
                  autoFocus
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="maryam@deedtree.app"
                  className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-2 text-[14.5px] text-[#F2ECE0] placeholder:text-[#6D857C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                  Today’s Niyyah
                </label>
                <input
                  type="text"
                  value={niyyah}
                  onChange={(e) => setNiyyah(e.target.value)}
                  className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-2 text-[14.5px] font-editorial italic text-[#F2ECE0] focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-[12px] text-[#F08D77]">{error}</p>}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleGuestClick}
                className="text-[12px] text-[#9EB2A9] hover:text-[#F7DF9F] underline underline-offset-4 cursor-pointer"
              >
                Or Continue as Guest (Instant Demo)
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.16em] uppercase font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Sign In &amp; Enter</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        <p className="font-editorial italic text-[14.5px] text-[#8EA49B]">
          “A blessed olive tree, neither of the east nor of the west…” — Surah An-Nur 24:35 · BuildGood × LaunchGood
        </p>
      </motion.div>
    </div>
  );
};
