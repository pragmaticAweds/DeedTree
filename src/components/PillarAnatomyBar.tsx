import React from 'react';
import { PILLAR_META } from '../data/botanicalData';
import type { DeedEntry, PillarId } from '../types/deed';

interface PillarAnatomyBarProps {
  deeds: DeedEntry[];
  activePillar: PillarId | 'all';
  onSelectPillar: (pillar: PillarId) => void;
}

const PILLAR_ORDER: PillarId[] = ['roots', 'trunk', 'leaves', 'blossoms'];

const SHORT_ANATOMY: Record<PillarId, string> = {
  roots: 'Roots',
  trunk: 'Trunk',
  leaves: 'Canopy',
  blossoms: 'Fruit',
};

export const PillarAnatomyBar: React.FC<PillarAnatomyBarProps> = ({
  deeds,
  activePillar,
  onSelectPillar,
}) => {
  const counts: Record<PillarId, number> = {
    roots: 0,
    trunk: 0,
    leaves: 0,
    blossoms: 0,
  };
  deeds.forEach((d) => {
    counts[d.pillar] += 1;
  });

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-b border-[#D6CEBE] divide-y sm:divide-y-0 sm:divide-x divide-[#D6CEBE]">
      {PILLAR_ORDER.map((id) => {
        const meta = PILLAR_META[id];
        const count = counts[id];
        const isActive = activePillar === id;

        return (
          <button
            key={id}
            onClick={() => onSelectPillar(id)}
            className={`group text-left px-3.5 py-3.5 transition-colors cursor-pointer ${
              isActive ? 'bg-[#EAE3D5]' : 'hover:bg-[#EFEAE0]/70'
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[10.5px] uppercase tracking-[0.14em] text-[#7D776C] group-hover:text-[#1A1916] transition-colors">
                {SHORT_ANATOMY[id]}
              </span>
              <span className="font-display text-[24px] leading-none text-[#1A1916] tabular-nums">
                {count}
              </span>
            </div>
            <p className="text-[12.5px] text-[#59554C] mt-1 truncate">
              {meta.name}
            </p>
          </button>
        );
      })}
    </div>
  );
};
