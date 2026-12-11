import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, ExternalLink, Heart, LogOut, RotateCcw, X } from 'lucide-react';
import {
  SKY_THEMES,
  TREE_SPECIES,
  TREE_STAGES,
  getStageForPoints,
} from '../data/botanicalData';
import type { DeedTreeState, SkyMode } from '../types/deed';
import type { AuthSession } from '../utils/apiClient';
import {
  buildShareUrl,
  downloadSeedCardPng,
  generateQrDataUrl,
} from '../utils/exportPrint';

interface BotanicalPlateModalProps {
  state: DeedTreeState;
  session: AuthSession | null;
  onClose: () => void;
  onChangeSkyMode: (sky: SkyMode) => void;
  onChangeDedication: (dedication: string) => void;
  onPreviewWaterPage: (handle: string) => void;
  onSwitchAccount: () => void;
  onResetAll: () => void;
}

export const BotanicalPlateModal: React.FC<BotanicalPlateModalProps> = ({
  state,
  session,
  onClose,
  onChangeSkyMode,
  onChangeDedication,
  onPreviewWaterPage,
  onSwitchAccount,
  onResetAll,
}) => {
  const [modalTab, setModalTab] = useState<'share' | 'guide'>('share');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrUrl, setQrUrl] = useState<string>('');

  const species = TREE_SPECIES.olive;
  const totalPoints = state.deeds.reduce((s, d) => s + d.growthPoints, 0);
  const { current: stage } = getStageForPoints(totalPoints);
  const shareUrl = buildShareUrl(session?.handle || state.keeperName);
  const artworkSrc = `/trees/stage-${stage.level}.jpg`;

  useEffect(() => {
    let active = true;
    generateQrDataUrl(shareUrl)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadSeedCardPng(state, shareUrl);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2400);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl folio-surface border border-[#E8BC64]/30 shadow-[0_32px_90px_rgba(0,0,0,0.92)] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-7 py-5 border-b border-white/10 flex items-baseline justify-between">
          <div>
            <p className="font-crest text-[10px] tracking-[0.26em] uppercase text-[#E8BC64]">
              Archival Seed Card
            </p>
            <h2 className="font-display text-4xl font-normal text-[#F2ECE0] leading-none mt-1">
              Share Your Tree
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
            aria-label="Close share modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Underlined Switch with Smooth Sliding Gold Indicator */}
        <div className="px-7 pt-4 border-b border-white/10 flex items-center gap-6 text-[12.5px]">
          {[
            { id: 'share' as const, label: 'Seed Card & QR' },
            { id: 'guide' as const, label: 'Atmosphere & Account' },
          ].map((tab) => {
            const active = modalTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setModalTab(tab.id)}
                className={`relative pb-3 transition-colors cursor-pointer ${
                  active ? 'text-[#F7DF9F] font-medium' : 'text-[#849B92] hover:text-[#F2ECE0]'
                }`}
              >
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="shareModalUnderline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content with Directional Swipe */}
        <div className="p-6 sm:p-7 overflow-y-auto overflow-x-hidden flex-1">
          <AnimatePresence mode="wait" initial={false}>
          {modalTab === 'share' ? (
            <motion.div
              key="modal-share"
              initial={{ x: -28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -28, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="border border-[#E8BC64]/35 bg-[#061310] p-5 space-y-4"
            >
              <div className="flex items-center justify-between font-crest text-[9.5px] tracking-[0.22em] uppercase text-[#9EB2A9]">
                <span className="text-[#E8BC64]">DEEDTREE · SEED CARD</span>
                <span>
                  STAGE 0{stage.level} · {stage.name}
                </span>
              </div>

              {/* Sculptural Andalusian Arch Preview */}
              <div className="w-full max-w-[300px] mx-auto aspect-[4/3.4] arch-frame overflow-hidden border border-[#E8BC64]/40">
                <img
                  src={artworkSrc}
                  alt={`${state.keeperName}'s ${species.name}`}
                  className="w-full h-full object-cover block"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-3xl text-[#F2ECE0] leading-none">
                    {state.keeperName}’s {species.name}
                  </h3>
                  {state.dedication && (
                    <p className="inline-flex items-center gap-1.5 font-editorial italic text-[14.5px] text-[#F7DF9F]">
                      <Heart className="w-3 h-3 text-[#E8BC64]" />
                      <span>{state.dedication}</span>
                    </p>
                  )}
                  <p className="text-[12px] text-[#E8BC64] tabular-nums">
                    {stage.name} · {state.istiqamahDays}d streak · {state.deeds.length} deeds
                    {state.externalWaterCount > 0
                      ? ` · ${state.externalWaterCount} Duas received`
                      : ''}
                  </p>
                  <p className="font-editorial italic text-[14.5px] text-[#9EB2A9] line-clamp-1">
                    “{state.dailyNiyyah}”
                  </p>
                  <button
                    type="button"
                    onClick={() => onPreviewWaterPage(session?.handle || state.keeperName)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] text-[#5AD1A4] hover:text-[#F7DF9F] underline underline-offset-4 cursor-pointer truncate max-w-full"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      Open Live “Send Rain &amp; Dua” Page ({shareUrl.replace(/^https?:\/\//, '')})
                    </span>
                  </button>
                </div>

                {qrUrl && (
                  <div className="shrink-0 self-start sm:self-center flex flex-col items-center border border-[#E8BC64]/35 bg-[#0A1D18] p-1.5">
                    <img
                      src={qrUrl}
                      alt="QR code linking to DeedTree"
                      className="w-20 h-20"
                    />
                    <span className="font-crest text-[8px] tracking-[0.18em] uppercase text-[#E8BC64] mt-1">
                      Scan
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="modal-guide"
              initial={{ x: 28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 28, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-[#F2ECE0]">
                    {session?.isGuest
                      ? 'Guest Demo Session'
                      : `Signed in as ${session?.identifier || state.keeperName}`}
                  </p>
                  <p className="text-[12px] text-[#849B92]">
                    Database:{' '}
                    <strong className="uppercase text-[#5AD1A4]">
                      {session?.driver || 'local'}
                    </strong>{' '}
                    · @{session?.handle || 'traveler'}
                  </p>
                </div>
                <button
                  onClick={onSwitchAccount}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/20 hover:border-[#E8BC64] text-[11px] font-crest tracking-[0.14em] uppercase text-[#F2ECE0] cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {session?.isGuest ? 'Sign In' : 'Switch Account'}
                </button>
              </div>

              {/* Tree Dedication (Sadaqah Jariyah Tribute) */}
              <div className="space-y-2 border-b border-white/10 pb-5">
                <label className="block font-crest text-[10px] tracking-[0.22em] uppercase text-[#E8BC64]">
                  Tree Dedication (Sadaqah Jariyah Tribute)
                </label>
                <input
                  type="text"
                  value={state.dedication}
                  onChange={(e) => onChangeDedication(e.target.value)}
                  placeholder="In honor of my late grandmother, Amina…"
                  className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-1.5 font-editorial italic text-[16.5px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none"
                />
                <p className="text-[11.5px] text-[#849B92]">
                  Shown on your Sanctuary, Seed Card, and public “Send Rain &amp; Dua” link.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#849B92]">
                  Sanctuary Light Atmosphere
                </p>
                <div className="divide-y divide-white/10 border-t border-b border-white/10">
                  {(['isha', 'fajr', 'sunlit', 'asr'] as SkyMode[]).map((id) => {
                    const theme = SKY_THEMES[id];
                    const active = state.skyMode === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onChangeSkyMode(id)}
                        className={`w-full py-2.5 px-2 flex items-baseline justify-between text-left transition-colors cursor-pointer ${
                          active ? 'bg-[#E8BC64]/12' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="font-display text-2xl text-[#F2ECE0]">
                          {theme.label}
                        </span>
                        <span className="font-arabic text-[16px] text-[#E8BC64]">
                          {theme.arabic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#849B92]">
                  Five Living Stages of the Blessed Olive
                </p>
                <div className="divide-y divide-white/10 border-t border-b border-white/10">
                  {TREE_STAGES.map((st) => {
                    const unlocked = totalPoints >= st.minPoints;
                    return (
                      <div
                        key={st.level}
                        className={`py-2 flex items-baseline justify-between text-[13px] ${
                          unlocked ? 'text-[#F2ECE0]' : 'text-[#6D857C]'
                        }`}
                      >
                        <span>
                          0{st.level} · {st.name}
                        </span>
                        <span className="text-[11px] font-crest tracking-wider text-[#E8BC64] tabular-nums">
                          {unlocked ? 'UNLOCKED' : `${st.minPoints} PTS`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#849B92]">
                <span>{totalPoints} total nourishment points</span>
                <button
                  onClick={onResetAll}
                  className="inline-flex items-center gap-1.5 text-[#F08D77] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo Sanctuary
                </button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Pinned Share Footer */}
        {modalTab === 'share' && (
          <div className="px-7 py-4 border-t border-white/10 bg-[#071511] grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4" />
                  Seed Card Downloaded
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  {downloading ? 'Rendering PNG…' : 'Download Image'}
                </>
              )}
            </button>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-white/25 hover:border-[#E8BC64] text-[#F2ECE0] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#5AD1A4]" />
                  Water Link Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy “Send Dua” Link
                </>
              )}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
