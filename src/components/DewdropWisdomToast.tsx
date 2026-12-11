import React from 'react';
import { motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { DEED_IMPACT_META } from '../data/botanicalData';
import type { DeedEntry, DewdropWisdom } from '../types/deed';

interface DewdropWisdomToastProps {
  deed: DeedEntry;
  wisdom: DewdropWisdom;
  onCollect: () => void;
  onDismiss: () => void;
}

export const DewdropWisdomToast: React.FC<DewdropWisdomToastProps> = ({
  deed,
  wisdom,
  onCollect,
  onDismiss,
}) => {
  const impactInfo = DEED_IMPACT_META[deed.impact];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-20 lg:bottom-8 right-4 left-4 sm:left-auto sm:right-8 z-40 sm:w-[400px]"
    >
      <div className="folio-surface border border-[#E8BC64]/45 p-6 shadow-[0_28px_70px_rgba(0,0,0,0.9)]">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#E8BC64]">
              Dewdrop Wisdom
            </p>
            <p className="text-[12.5px] text-[#F2ECE0] mt-1 flex items-center gap-2">
              <span>
                +{deed.growthPoints} pts · {impactInfo.treeEffect}
              </span>
              {deed.isSecret && (
                <span className="inline-flex items-center gap-1 text-[#F7DF9F] text-[11px]">
                  · <Lock className="w-2.5 h-2.5" /> Golden Glow
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onDismiss}
            className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
            aria-label="Dismiss dewdrop"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <blockquote className="mt-4 pl-4 border-l border-[#E8BC64]/70 space-y-1.5">
          <p className="font-editorial italic text-[17px] text-[#F2ECE0] leading-relaxed">
            “{wisdom.quote}”
          </p>
          <footer className="font-crest text-[9.5px] tracking-[0.18em] uppercase text-[#E8BC64]/85">
            — {wisdom.source}
          </footer>
        </blockquote>

        <p className="text-[12.5px] text-[#9EB2A9] mt-3 leading-relaxed">
          {wisdom.reflection}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-[11.5px] text-[#748B82]">
            {deed.isSecret ? 'Protected in Journal' : `Rooted in ${deed.category}`}
          </span>
          <button
            onClick={onCollect}
            className="px-5 py-2 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[10.5px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
          >
            Collect Dewdrop
          </button>
        </div>
      </div>
    </motion.div>
  );
};
