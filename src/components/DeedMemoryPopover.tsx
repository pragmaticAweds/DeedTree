import React from 'react';
import { motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { DEED_IMPACT_META } from '../data/botanicalData';
import type { DeedEntry } from '../types/deed';

interface DeedMemoryPopoverProps {
  deed: DeedEntry;
  onClose: () => void;
}

export const DeedMemoryPopover: React.FC<DeedMemoryPopoverProps> = ({
  deed,
  onClose,
}) => {
  const dateLabel = new Date(deed.timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.18 }}
      className="folio-surface border border-[#E8BC64]/35 p-5 w-[min(360px,calc(100vw-2rem))] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
    >
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 font-crest text-[9.5px] tracking-[0.18em] uppercase text-[#5AD1A4]">
          <span>{deed.category}</span>
          {deed.isSecret && (
            <span className="inline-flex items-center gap-1 text-[#E8BC64]">
              · <Lock className="w-2.5 h-2.5" /> Sirr
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
          aria-label="Close memory card"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h4 className="font-display text-[24px] text-[#F2ECE0] leading-snug mt-3.5">
        {deed.title}
      </h4>

      {deed.note && (
        <p className="font-editorial italic text-[15.5px] text-[#9EB2A9] mt-2 leading-relaxed">
          “{deed.note}”
        </p>
      )}

      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-[11px] text-[#748B82]">
        <span className="whitespace-nowrap">{dateLabel}</span>
        <span className="text-[#E8BC64] tabular-nums whitespace-nowrap">
          +{deed.growthPoints} pts · {DEED_IMPACT_META[deed.impact]?.treeEffect}
        </span>
      </div>
    </motion.div>
  );
};
