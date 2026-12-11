import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { DEED_CATEGORY_META, DEED_IMPACT_META } from '../data/botanicalData';
import type { DeedCategory, DeedImpact, PillarId } from '../types/deed';

interface LogDeedModalProps {
  initialCategory?: DeedCategory;
  onClose: () => void;
  onSubmit: (payload: {
    pillar: PillarId;
    category: DeedCategory;
    impact: DeedImpact;
    isSecret: boolean;
    title: string;
    note?: string;
    growthPoints: number;
  }) => void;
}

const CATEGORIES: DeedCategory[] = [
  'Kindness',
  'Charity',
  'Family',
  'Community',
  'Worship',
];

const IMPACTS: DeedImpact[] = ['small', 'medium', 'big'];

export const LogDeedModal: React.FC<LogDeedModalProps> = ({
  initialCategory = 'Kindness',
  onClose,
  onSubmit,
}) => {
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<DeedCategory>(initialCategory);
  const [impact, setImpact] = useState<DeedImpact>('medium');
  const [isSecret, setIsSecret] = useState<boolean>(
    DEED_CATEGORY_META[initialCategory].defaultSecret
  );
  const [userManuallyToggledSecret, setUserManuallyToggledSecret] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSelectCategory = (nextCat: DeedCategory) => {
    setCategory(nextCat);
    if (nextCat === 'Charity') {
      setIsSecret(true);
      setUserManuallyToggledSecret(false);
    } else if (!userManuallyToggledSecret) {
      setIsSecret(false);
    }
  };

  const handleToggleSecret = () => {
    setIsSecret((prev) => !prev);
    setUserManuallyToggledSecret(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = description.trim();
    if (!trimmed) return;

    const impactInfo = DEED_IMPACT_META[impact];
    const catInfo = DEED_CATEGORY_META[category];

    let resolvedPillar: PillarId = catInfo.pillar;
    if (category !== 'Charity' && category !== 'Worship') {
      if (impact === 'small') resolvedPillar = 'leaves';
      else if (impact === 'medium') resolvedPillar = 'trunk';
      else resolvedPillar = 'blossoms';
    }

    onSubmit({
      pillar: resolvedPillar,
      category,
      impact,
      isSecret,
      title: trimmed,
      note: note.trim() || undefined,
      growthPoints: impactInfo.points,
    });
  };

  const selectedImpact = DEED_IMPACT_META[impact];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl folio-surface border border-[#E8BC64]/30 shadow-[0_32px_90px_rgba(0,0,0,0.9)] overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-baseline justify-between">
          <div>
            <p className="font-crest text-[10px] tracking-[0.26em] uppercase text-[#E8BC64]">
              New Living Memory
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#F2ECE0] leading-none mt-1">
              Log a Good Deed
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
            aria-label="Close log deed sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-5 sm:p-7 space-y-6 overflow-y-auto overscroll-contain">
          {/* Description */}
          <div className="space-y-3">
            <label
              htmlFor="deed-description"
              className="block font-crest text-[10px] tracking-[0.22em] uppercase text-[#9EB2A9]"
            >
              What good deed did you plant?
            </label>
            <textarea
              id="deed-description"
              autoFocus
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paid for a neighbor’s groceries, called my mother, or gave quiet Sadaqah…"
              className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-2 text-[16px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none resize-none leading-relaxed"
              required
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional quiet reflection or intention…"
              className="w-full bg-transparent border-b border-white/10 focus:border-[#E8BC64] py-1.5 font-editorial italic text-[15.5px] text-[#B5C4BC] placeholder:text-[#637B72] focus:outline-none"
            />
          </div>

          {/* Categories */}
          <div className="space-y-2.5">
            <span className="block font-crest text-[10px] tracking-[0.22em] uppercase text-[#9EB2A9]">
              Category
            </span>
            <div className="flex items-center gap-x-5 text-[13px] border-b border-white/10 overflow-x-auto no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => handleSelectCategory(cat)}
                    className={`relative pb-2.5 whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-[#F7DF9F] font-medium'
                        : 'text-[#7D948B] hover:text-[#F2ECE0]'
                    }`}
                  >
                    {cat}
                    {active && (
                      <motion.span
                        layoutId="logCategoryUnderline"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Impact Size Selector */}
          <div className="space-y-2.5">
            <span className="block font-crest text-[10px] tracking-[0.22em] uppercase text-[#9EB2A9]">
              Impact Size
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/12 divide-y sm:divide-y-0 sm:divide-x divide-white/12">
              {IMPACTS.map((id) => {
                const info = DEED_IMPACT_META[id];
                const selected = impact === id;
                const isBig = id === 'big';

                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setImpact(id)}
                    className={`text-left p-4 transition-colors cursor-pointer ${
                      selected
                        ? isBig
                          ? 'bg-[#E8BC64]/16'
                          : 'bg-[#5AD1A4]/14'
                        : 'bg-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`block font-crest text-[11px] tracking-[0.14em] tabular-nums ${
                        isBig ? 'text-[#F7DF9F]' : 'text-[#5AD1A4]'
                      }`}
                    >
                      +{info.points} PTS
                    </span>
                    <p className="font-display text-[21px] text-[#F2ECE0] mt-1 leading-tight">
                      {info.label}
                    </p>
                    <p className="font-editorial italic text-[13.5px] text-[#9EB2A9] mt-0.5">
                      {info.treeEffect}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secret Deed (Sadaqah Sirr) Privacy Toggle */}
          <div
            className={`border p-4 transition-colors ${
              isSecret
                ? 'border-[#E8BC64]/55 bg-[#E8BC64]/10'
                : 'border-white/12 bg-white/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Lock
                    className={`w-3.5 h-3.5 ${
                      isSecret ? 'text-[#F7DF9F]' : 'text-[#7D948B]'
                    }`}
                  />
                  <span className="font-display text-[22px] text-[#F2ECE0] leading-none">
                    Secret Deed (Sadaqah Sirr)
                  </span>
                  {category === 'Charity' && (
                    <span className="text-[10px] font-crest tracking-[0.14em] uppercase text-[#E8BC64]">
                      · Default for Charity
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-[#9EB2A9]">
                  Hides the deed text from friends while illuminating your tree with a soft golden glow.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isSecret}
                aria-label="Toggle Secret Deed (Sadaqah Sirr)"
                onClick={handleToggleSecret}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  isSecret ? 'bg-[#E8BC64]' : 'bg-white/15'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-[#06120F] transition-transform ${
                    isSecret ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10">
            <p className="text-[12px] text-[#9EB2A9]">
              +{selectedImpact.points} pts · {selectedImpact.treeEffect}
              {isSecret ? ' · Soft Golden Glow' : ''}
            </p>
            <button
              type="submit"
              disabled={!description.trim()}
              className="w-full sm:w-auto px-7 py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] disabled:opacity-35 text-[#06120F] font-crest text-[11.5px] tracking-[0.18em] uppercase font-semibold transition-colors cursor-pointer"
            >
              Plant This Deed
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
