import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, CloudRain, Heart, Lock, Sparkles } from 'lucide-react';
import { TREE_STAGES } from '../data/botanicalData';
import type { PublicSeedProfile } from '../types/deed';
import { fetchPublicSeed, sendPublicWaterDua } from '../utils/apiClient';
import { playRainDuaSound } from '../utils/soundEngine';

interface PublicWaterPageProps {
  handle: string;
  fallbackProfile?: PublicSeedProfile;
  onEnterOwnSanctuary: () => void;
}

export const PublicWaterPage: React.FC<PublicWaterPageProps> = ({
  handle,
  fallbackProfile,
  onEnterOwnSanctuary,
}) => {
  const [profile, setProfile] = useState<PublicSeedProfile | null>(
    fallbackProfile ?? null
  );
  const [loading, setLoading] = useState(!fallbackProfile);
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [isSecret, setIsSecret] = useState(true);
  const [sending, setSending] = useState(false);
  const [justWatered, setJustWatered] = useState(false);
  const [hasWateredOnce, setHasWateredOnce] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicSeed(handle).then((remote) => {
      if (!active) return;
      if (remote) {
        setProfile(remote);
      } else if (!fallbackProfile) {
        setProfile({
          handle,
          keeperName: handle.charAt(0).toUpperCase() + handle.slice(1),
          dedication: 'In honor of loved ones & quiet Barakah',
          species: 'olive',
          stage: 4,
          istiqamahDays: 7,
          totalDeeds: 12,
          totalPoints: 165,
          dailyNiyyah: 'To plant one sincere act of mercy and steadiness each day.',
          wateredCount: 3,
          recentDuas: [],
        });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [handle, fallbackProfile]);

  const handleSendRain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    playRainDuaSound(true);
    setJustWatered(true);

    try {
      const res = await sendPublicWaterDua(handle, {
        senderName: isSecret ? 'A Loved One' : senderName.trim() || 'A Friend',
        message:
          message.trim() ||
          'May Allah accept every unseen deed and shade you under His mercy.',
        isSecret,
      });

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              wateredCount: res ? res.wateredCount : prev.wateredCount + 1,
              recentDuas: res
                ? res.recentDuas
                : [
                    {
                      id: `local-${Date.now()}`,
                      senderName: isSecret
                        ? 'A Loved One (Secret Dua)'
                        : senderName.trim() || 'A Friend',
                      message: isSecret
                        ? 'Sent rain & a quiet Dua in the unseen ✨'
                        : message.trim() || 'May Allah bless your tree.',
                      isSecret,
                      createdAt: new Date().toISOString(),
                    },
                    ...prev.recentDuas,
                  ],
            }
          : prev
      );
      setHasWateredOnce(true);
      setMessage('');
    } finally {
      setSending(false);
      window.setTimeout(() => setJustWatered(false), 1600);
    }
  };

  if (loading || !profile) {
    return (
      <div className="h-[100dvh] bg-[#06120F] flex items-center justify-center text-[#E8BC64] font-crest text-[11px] tracking-[0.26em] uppercase">
        Entering Living Sanctuary…
      </div>
    );
  }

  const stageInfo =
    TREE_STAGES[Math.min(5, Math.max(1, profile.stage)) - 1] || TREE_STAGES[2];

  return (
    <div className="h-[100dvh] overflow-y-auto overscroll-contain bg-[#06120F] text-[#F2ECE0] relative">
      {/* Ambient midnight sanctuary glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 25%, rgba(28, 92, 72, 0.5) 0%, transparent 72%), radial-gradient(ellipse 40% 35% at 50% 60%, rgba(232, 188, 100, 0.14) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Top Wordmark & Quick Own-Tree Link */}
        <header className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={onEnterOwnSanctuary}
            className="font-crest text-[16px] tracking-[0.24em] uppercase text-[#F2ECE0] hover:text-[#F7DF9F] cursor-pointer"
          >
            DeedTree
          </button>
          <button
            type="button"
            onClick={onEnterOwnSanctuary}
            className="inline-flex items-center gap-1.5 font-crest text-[10px] tracking-[0.18em] uppercase text-[#E8BC64] hover:text-[#F7DF9F] cursor-pointer"
          >
            <span>Plant Your Own Tree</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </header>

        {/* Keeper Title & Sadaqah Jariyah Dedication */}
        <section className="text-center space-y-2.5">
          <p className="font-crest text-[10px] tracking-[0.28em] uppercase text-[#5AD1A4]">
            No Sign-Up Needed · Send Rain &amp; a Secret Dua
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#F2ECE0] leading-tight">
            {profile.keeperName}’s Blessed Olive
          </h1>
          {profile.dedication && (
            <p className="inline-flex items-center justify-center gap-1.5 font-editorial italic text-[17px] text-[#F7DF9F]">
              <Heart className="w-3.5 h-3.5 text-[#E8BC64]" />
              <span>Planted {profile.dedication}</span>
            </p>
          )}
          <p className="font-editorial italic text-[15.5px] text-[#9EB2A9]">
            “{profile.dailyNiyyah}”
          </p>
        </section>

        {/* Illuminated Andalusian Archway Framing Their Live Tree + Rain Animation */}
        <div className="relative w-full max-w-[360px] mx-auto aspect-[4/4.3] arch-frame overflow-hidden border border-[#E8BC64]/45 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
          <img
            src={`/trees/stage-${Math.min(5, Math.max(1, profile.stage))}.jpg`}
            alt={`${profile.keeperName}'s living DeedTree`}
            className="w-full h-full object-cover object-center animate-grove-breathe"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,18,15,0.12) 0%, transparent 45%, rgba(6,18,15,0.88) 100%)',
            }}
          />

          {/* Live Rainfall & Golden Ripple Choreography */}
          <AnimatePresence>
            {justWatered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1.35, ease: 'easeOut' }}
                  className="w-40 h-40 rounded-full border border-[#F7DF9F]"
                  style={{ boxShadow: '0 0 60px rgba(232,188,100,0.65)' }}
                />
                {[18, 30, 42, 54, 66, 78, 86].map((pct, i) => (
                  <motion.span
                    key={pct}
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 360, opacity: [0, 0.95, 0] }}
                    transition={{ duration: 1.05, delay: i * 0.06, ease: 'easeIn' }}
                    style={{ left: `${pct}%`, top: '6%' }}
                    className="absolute w-[1.5px] h-12 bg-gradient-to-b from-transparent via-[#F7DF9F] to-[#5AD1A4]"
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-4 inset-x-5 text-center space-y-0.5">
            <p className="font-crest text-[9.5px] tracking-[0.22em] uppercase text-[#E8BC64]">
              Stage 0{stageInfo.level} · {stageInfo.name} · {profile.istiqamahDays}d Streak
            </p>
            <p className="text-[12.5px] text-[#F2ECE0] tabular-nums">
              Watered with <strong className="text-[#F7DF9F]">{profile.wateredCount}</strong> Duas from loved ones
            </p>
          </div>
        </div>

        {/* Zero-Signup Send Rain & Secret Dua Form */}
        <form
          onSubmit={handleSendRain}
          className="border border-[#E8BC64]/30 bg-[#0A1B16]/85 p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#E8BC64]">
              Water {profile.keeperName}’s Tree
            </span>
            <button
              type="button"
              onClick={() => setIsSecret((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-[11px] cursor-pointer transition-colors ${
                isSecret ? 'text-[#F7DF9F]' : 'text-[#849B92] hover:text-[#F2ECE0]'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>{isSecret ? 'Secret Dua (Unseen ✨)' : 'Show My Name & Note'}</span>
            </button>
          </div>

          {!isSecret && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name (optional)"
                className="bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-1.5 text-[14px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none"
              />
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Short Dua whisper…"
                className="bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-1.5 font-editorial italic text-[15px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3.5 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.2em] uppercase font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {justWatered ? (
              <>
                <Check className="w-4 h-4" />
                <span>Rain &amp; Dua Sent!</span>
              </>
            ) : (
              <>
                <CloudRain className="w-4 h-4" />
                <span>
                  {hasWateredOnce
                    ? `Send Another Drop to ${profile.keeperName}`
                    : `Send Rain & Secret Dua to ${profile.keeperName}`}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Viral Acquisition Conversion Banner after Watering */}
        {hasWateredOnce && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-[#5AD1A4]/45 bg-[#5AD1A4]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#5AD1A4] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Barakah Shared
              </p>
              <p className="font-display text-2xl text-[#F2ECE0] leading-snug">
                You just watered {profile.keeperName}’s tree. Plant your own living seed in 1 tap.
              </p>
            </div>
            <button
              type="button"
              onClick={onEnterOwnSanctuary}
              className="shrink-0 px-5 py-2.5 border border-[#E8BC64] bg-[#E8BC64]/15 hover:bg-[#E8BC64] text-[#F7DF9F] hover:text-[#06120F] font-crest text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span>Plant My Tree</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}

        {/* Recent Duas Feed */}
        {profile.recentDuas.length > 0 && (
          <section className="space-y-3 pt-2 border-t border-white/10">
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#8EA49B]">
              Recent Rain &amp; Duas ({profile.wateredCount})
            </p>
            <div className="divide-y divide-white/[0.08]">
              {profile.recentDuas.slice(0, 6).map((dua) => (
                <div key={dua.id} className="py-3 flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#E8BC64] font-medium">
                      {dua.senderName}
                    </p>
                    <p className="font-editorial italic text-[15.5px] text-[#DCE6E0]">
                      {dua.message}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#6D857C] shrink-0">
                    {new Date(dua.createdAt).toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
