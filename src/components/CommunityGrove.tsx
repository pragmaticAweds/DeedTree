import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CloudRain, Copy, Lock, Plus, RefreshCw, X } from 'lucide-react';
import { TREE_STAGES } from '../data/botanicalData';
import type {
  CircleInfo,
  DeedEntry,
  GroveCompanion,
  TreeSpeciesId,
} from '../types/deed';

interface CommunityGroveProps {
  keeperName: string;
  keeperSpecies: TreeSpeciesId;
  keeperStage: number;
  keeperStreak: number;
  keeperDeeds: DeedEntry[];
  circle: CircleInfo;
  companions: GroveCompanion[];
  liveCircleCount: number;
  syncingCircle: boolean;
  onRefreshCircle: () => void;
  onSendWaterDua: (companionId: string) => void;
  onCreateCircle: (name: string, code: string) => void;
  onJoinCircle: (code: string) => void;
  onAddCompanion: (name: string, relation: string, species: TreeSpeciesId) => void;
}

function generateInviteCode(): string {
  const prefixes = ['TREE', 'LEAF', 'SEED', 'NOOR', 'DUAA'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(100 + Math.random() * 899);
  return `${prefix}-${num}`;
}

/** Sculptural Andalusian Archway framing each friend's living tree */
function ArchwayTreePortal({
  stage,
  isWatering,
  hasSecretGlow,
}: {
  stage: number;
  isWatering: boolean;
  hasSecretGlow?: boolean;
}) {
  const clamped = Math.min(5, Math.max(1, stage));
  return (
    <div className="relative w-full aspect-[4/4.6] arch-frame overflow-hidden border border-[#E8BC64]/30 bg-[#071511] group-hover:border-[#E8BC64]/70 transition-colors duration-500">
      <img
        src={`/trees/stage-${clamped}.jpg`}
        alt={`Stage ${clamped} tree`}
        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
      />
      {/* Soft twilight gradient inside bottom of arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,18,15,0.12) 0%, transparent 45%, rgba(6,18,15,0.86) 100%)',
        }}
      />
      {hasSecretGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(232, 188, 100, 0.22) 0%, transparent 64%)',
          }}
        />
      )}

      {/* Rain & Ripple Animation inside the Archway */}
      {isWatering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.25, opacity: 0.9 }}
            animate={{ scale: 1.85, opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="w-28 h-28 rounded-full border border-[#5AD1A4]"
            style={{ boxShadow: '0 0 36px rgba(90, 209, 164, 0.6)' }}
          />
          {[24, 38, 50, 62, 76].map((pct, i) => (
            <motion.span
              key={pct}
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 200, opacity: [0, 0.95, 0] }}
              transition={{ duration: 0.9, delay: i * 0.06 }}
              style={{ left: `${pct}%`, top: '12%' }}
              className="absolute w-[1.5px] h-8 bg-gradient-to-b from-transparent via-[#F7DF9F] to-[#5AD1A4]"
            />
          ))}
        </div>
      )}
    </div>
  );
}

export const CommunityGrove: React.FC<CommunityGroveProps> = ({
  keeperName,
  keeperSpecies,
  keeperStage,
  keeperStreak,
  keeperDeeds,
  circle,
  companions,
  liveCircleCount,
  syncingCircle,
  onRefreshCircle,
  onSendWaterDua,
  onCreateCircle,
  onJoinCircle,
  onAddCompanion,
}) => {
  const [wateringId, setWateringId] = useState<string | null>(null);
  const [showCircleModal, setShowCircleModal] = useState(false);
  const [circleTab, setCircleTab] = useState<'share' | 'join' | 'create'>('share');
  const [circleDir, setCircleDir] = useState<1 | -1>(1);
  const circleTabOrder: ('share' | 'join' | 'create')[] = ['share', 'join', 'create'];
  const handleSelectCircleTab = (next: 'share' | 'join' | 'create') => {
    setCircleDir(
      circleTabOrder.indexOf(next) >= circleTabOrder.indexOf(circleTab) ? 1 : -1
    );
    setCircleTab(next);
  };
  const [copied, setCopied] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinStatus, setJoinStatus] = useState<string | null>(null);
  const [newCircleName, setNewCircleName] = useState('');
  const [draftCode, setDraftCode] = useState(() => generateInviteCode());
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendRelation, setFriendRelation] = useState('Friend');

  const handleWater = (id: string) => {
    setWateringId(id);
    onSendWaterDua(id);
    window.setTimeout(() => setWateringId((curr) => (curr === id ? null : curr)), 1250);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(circle.inviteCode).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    onJoinCircle(cleaned);
    setJoinStatus(`Joined circle ${cleaned}.`);
    setJoinCode('');
    window.setTimeout(() => {
      setJoinStatus(null);
      setShowCircleModal(false);
    }, 1000);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCircleName.trim()) return;
    onCreateCircle(newCircleName.trim(), draftCode);
    setNewCircleName('');
    setCircleTab('share');
  };

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim()) return;
    onAddCompanion(friendName.trim(), friendRelation.trim() || 'Circle', 'olive');
    setFriendName('');
    setShowAddFriend(false);
  };

  const latestKeeperDeed = keeperDeeds[0];
  const keeperLoggedToday = Boolean(
    latestKeeperDeed &&
      new Date(latestKeeperDeed.timestamp).toDateString() === new Date().toDateString()
  );

  const totalWatered = companions.reduce((s, c) => s + c.wateredByFriends, 0);
  const loggedTodayCount =
    companions.filter((c) => c.loggedToday).length + (keeperLoggedToday ? 1 : 0);
  const collectiveDeeds =
    keeperDeeds.length + companions.reduce((s, c) => s + (c.deedCount || 0), 0);
  const goalTarget = circle.goalTarget || 150;
  const goalPct = Math.min(100, Math.round((collectiveDeeds / goalTarget) * 100));

  return (
    <div className="h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#06120F] relative pt-24 pb-28 lg:pb-16 px-5 sm:px-12 lg:pl-52 lg:pr-14">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 15%, rgba(28, 92, 72, 0.45) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-5xl space-y-12">
        {/* Chapter Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3 text-[10.5px] font-crest tracking-[0.26em] uppercase text-[#E8BC64]">
              <span>Chapter III · Shared Night Orchard</span>
              <span className="opacity-40">·</span>
              <button
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 text-[#F7DF9F] hover:underline cursor-pointer"
              >
                {circle.inviteCode}
                {copied ? <Check className="w-3 h-3 text-[#5AD1A4]" /> : <Copy className="w-3 h-3" />}
              </button>
              <span className="opacity-40">·</span>
              <button
                type="button"
                onClick={onRefreshCircle}
                className="inline-flex items-center gap-1 text-[#5AD1A4] hover:text-[#F7DF9F] cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${syncingCircle ? 'animate-spin' : ''}`} />
                <span>
                  {liveCircleCount > 0 ? `${liveCircleCount} Live Synced` : 'Live Sync'}
                </span>
              </button>
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-normal text-[#F2ECE0] leading-none">
              {circle.name}
            </h1>
            <p className="font-editorial italic text-[18px] text-[#9EB2A9]">
              {loggedTodayCount} of {companions.length + 1} nurtured today · {totalWatered} watered by friends
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setShowAddFriend((v) => !v)}
              className="text-[11.5px] font-crest tracking-[0.16em] uppercase text-[#B5C4BC] hover:text-[#F7DF9F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tree
            </button>
            <button
              onClick={() => {
                setCircleTab('share');
                setShowCircleModal(true);
              }}
              className="px-5 py-2.5 border border-[#E8BC64]/70 hover:bg-[#E8BC64] text-[#F7DF9F] hover:text-[#06120F] font-crest text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              Create / Join Circle
            </button>
          </div>
        </header>

        {/* SHARED CO-OP ORCHARD GOAL (Multiplayer Collective Progress) */}
        <section className="space-y-2.5 border-b border-white/10 pb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#E8BC64]">
              {circle.goalTitle || 'Co-Op Orchard Goal · Fund Clean Water Together'}
            </p>
            <span className="font-crest text-[11px] tracking-[0.14em] text-[#F7DF9F] tabular-nums">
              {collectiveDeeds} / {goalTarget} Collective Deeds ({goalPct}%)
            </span>
          </div>
          <div className="w-full h-[3px] bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${goalPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-[#5AD1A4] via-[#E8BC64] to-[#F7DF9F]"
            />
          </div>
          <p className="font-editorial italic text-[14.5px] text-[#8EA49B]">
            Every visible or secret deed planted by anyone in <strong className="text-[#F2ECE0] font-normal">{circle.inviteCode}</strong> fills this shared orchard together.
          </p>
        </section>

        {/* Inline Add Friend */}
        <AnimatePresence>
          {showAddFriend && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddFriendSubmit}
              className="overflow-hidden border border-[#E8BC64]/25 bg-[#0A1B16]/85 p-5 flex flex-col sm:flex-row gap-4 items-end"
            >
              <div className="flex-1 w-full">
                <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                  Companion Name
                </label>
                <input
                  type="text"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="e.g., Bilal"
                  className="w-full bg-transparent border-b border-white/25 py-1.5 text-[14.5px] text-[#F2ECE0] focus:outline-none focus:border-[#E8BC64]"
                  required
                />
              </div>
              <div className="w-full sm:w-36">
                <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                  Relation
                </label>
                <input
                  type="text"
                  value={friendRelation}
                  onChange={(e) => setFriendRelation(e.target.value)}
                  className="w-full bg-transparent border-b border-white/25 py-1.5 text-[14.5px] text-[#F2ECE0] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 bg-[#E8BC64] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold cursor-pointer"
              >
                Plant
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* ANDALUSIAN ARCHWAY ORCHARD GALLERY (3x2 Balanced Exhibition) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {/* Keeper's Own Archway */}
          <article className="group flex flex-col">
            <ArchwayTreePortal
              stage={keeperStage}
              isWatering={false}
              hasSecretGlow={Boolean(latestKeeperDeed?.isSecret)}
            />
            <div className="pt-4 space-y-2 text-center">
              <p className="text-[10px] font-crest tracking-[0.24em] uppercase text-[#E8BC64]">
                Your Sanctuary · {keeperStreak}d Steadfast
              </p>
              <h2 className="font-display text-[30px] text-[#F2ECE0] leading-none">
                {keeperName}
              </h2>
              <p className="text-[12px] text-[#849B92]">
                Stage 0{keeperStage} · {TREE_STAGES[keeperStage - 1]?.name} · Blessed Olive
              </p>
              {latestKeeperDeed && (
                <p
                  className={`font-editorial italic text-[16px] pt-1 ${
                    latestKeeperDeed.isSecret ? 'text-[#F7DF9F]' : 'text-[#B5C4BC]'
                  }`}
                >
                  {latestKeeperDeed.isSecret ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3" /> Nurture in secret ✨
                    </span>
                  ) : (
                    `“${latestKeeperDeed.title}”`
                  )}
                </p>
              )}
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#5AD1A4] pt-2">
                {keeperLoggedToday ? '● Nurtured Today' : '○ Ready Today'}
              </p>
            </div>
          </article>

          {/* Companion Archways */}
          {companions.map((comp) => {
            const isWatering = wateringId === comp.id;
            const stageInfo = TREE_STAGES[comp.stage - 1] ?? TREE_STAGES[1];

            return (
              <article key={comp.id} className="group flex flex-col justify-between">
                <div>
                  <ArchwayTreePortal
                    stage={comp.stage}
                    isWatering={isWatering}
                    hasSecretGlow={Boolean(comp.loggedToday && comp.latestDeedSecret)}
                  />
                  <div className="pt-4 space-y-1.5 text-center">
                    <p className="text-[10px] font-crest tracking-[0.22em] uppercase text-[#849B92]">
                      {comp.relation} · {comp.location} ·{' '}
                      <span className="text-[#E8BC64] tabular-nums">{comp.streakDays}d</span>
                    </p>
                    <h2 className="font-display text-[30px] text-[#F2ECE0] leading-none">
                      {comp.name}
                    </h2>
                    <p className="text-[12px] text-[#849B92]">
                      Stage 0{comp.stage} · {stageInfo.name}
                    </p>

                    <div className="pt-1.5 min-h-[46px] flex items-center justify-center">
                      {comp.loggedToday ? (
                        comp.latestDeedSecret ? (
                          <p className="font-editorial italic text-[16px] text-[#F7DF9F] inline-flex items-center gap-1.5">
                            <Lock className="w-3 h-3" />
                            <span>Nurture in secret ✨</span>
                          </p>
                        ) : (
                          <p className="font-editorial italic text-[15.5px] text-[#B5C4BC] line-clamp-2">
                            “{comp.latestDeedText || comp.niyyah}”
                          </p>
                        )
                      ) : (
                        <p className="font-editorial italic text-[15px] text-[#6D857C]">
                          Resting gently today
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hairline Footer: Watered Counter + Send Water / Dua */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[12px]">
                  <span className="text-[#849B92] tabular-nums">
                    <strong className="text-[#F2ECE0] font-medium">
                      {comp.wateredByFriends}
                    </strong>{' '}
                    watered
                  </span>
                  <button
                    onClick={() => handleWater(comp.id)}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-crest tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                      isWatering
                        ? 'text-[#5AD1A4]'
                        : 'text-[#F7DF9F] hover:text-[#5AD1A4]'
                    }`}
                  >
                    <CloudRain className="w-3.5 h-3.5" />
                    {isWatering ? 'Watered!' : 'Send Water / Dua'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* CREATE / JOIN CIRCLE FOLIO DRAWER */}
      <AnimatePresence>
        {showCircleModal && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCircleModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md folio-surface border border-[#E8BC64]/30 p-7 space-y-6"
            >
              <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="font-crest text-[10px] tracking-[0.26em] uppercase text-[#E8BC64]">
                    Shared Circle
                  </p>
                  <h3 className="font-display text-3xl text-[#F2ECE0]">
                    Create or Join
                  </h3>
                </div>
                <button
                  onClick={() => setShowCircleModal(false)}
                  className="text-[#849B92] hover:text-[#F2ECE0] cursor-pointer"
                  aria-label="Close circle modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-6 border-b border-white/10 text-[12.5px]">
                {[
                  { id: 'share', label: 'Invite Code' },
                  { id: 'join', label: 'Join' },
                  { id: 'create', label: 'Create' },
                ].map((t) => {
                  const active = circleTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => handleSelectCircleTab(t.id as 'share' | 'join' | 'create')}
                      className={`relative pb-3 transition-colors cursor-pointer ${
                        active
                          ? 'text-[#F7DF9F] font-medium'
                          : 'text-[#849B92] hover:text-[#F2ECE0]'
                      }`}
                    >
                      {t.label}
                      {active && (
                        <motion.span
                          layoutId="circleModalUnderline"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E8BC64]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-hidden">
                <AnimatePresence mode="wait" custom={circleDir} initial={false}>
              {circleTab === 'share' && (
                <motion.div
                  key="circle-share"
                  custom={circleDir}
                  initial={{ x: circleDir * 28, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: circleDir * -28, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5 text-center py-2"
                >
                  <p className="text-[11px] font-crest tracking-[0.2em] uppercase text-[#9EB2A9]">
                    {circle.name}
                  </p>
                  <p className="font-crest text-4xl tracking-[0.22em] text-[#F7DF9F]">
                    {circle.inviteCode}
                  </p>
                  <p className="font-editorial italic text-[16px] text-[#9EB2A9]">
                    Share this 6-character code with loved ones so their trees appear inside your archway gallery.
                  </p>
                  <button
                    onClick={handleCopyCode}
                    className="w-full py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.18em] uppercase font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Code Copied' : `Copy ${circle.inviteCode}`}
                  </button>
                </motion.div>
              )}

              {circleTab === 'join' && (
                <motion.form
                  key="circle-join"
                  custom={circleDir}
                  initial={{ x: circleDir * 28, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: circleDir * -28, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleJoinSubmit}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                      Invite Code
                    </label>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="TREE-786"
                      className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-2 font-crest text-2xl tracking-[0.18em] text-[#F2ECE0] focus:outline-none"
                      required
                    />
                    <p className="text-[12px] text-[#849B92] mt-2">
                      Demo:{' '}
                      <button
                        type="button"
                        onClick={() => setJoinCode('TREE-786')}
                        className="text-[#E8BC64] underline cursor-pointer"
                      >
                        TREE-786
                      </button>{' '}
                      ·{' '}
                      <button
                        type="button"
                        onClick={() => setJoinCode('NOOR-313')}
                        className="text-[#E8BC64] underline cursor-pointer"
                      >
                        NOOR-313
                      </button>
                    </p>
                  </div>
                  {joinStatus && <p className="text-[13px] text-[#5AD1A4]">{joinStatus}</p>}
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.18em] uppercase font-semibold cursor-pointer"
                  >
                    Join Orchard
                  </button>
                </motion.form>
              )}

              {circleTab === 'create' && (
                <motion.form
                  key="circle-create"
                  custom={circleDir}
                  initial={{ x: circleDir * 28, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: circleDir * -28, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleCreateSubmit}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                      Circle Name
                    </label>
                    <input
                      type="text"
                      value={newCircleName}
                      onChange={(e) => setNewCircleName(e.target.value)}
                      placeholder="Al-Fajr Family Grove"
                      className="w-full bg-transparent border-b border-white/25 focus:border-[#E8BC64] py-2 text-[15px] text-[#F2ECE0] focus:outline-none"
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <p className="text-[10px] font-crest tracking-[0.18em] uppercase text-[#849B92]">
                        Generated Code
                      </p>
                      <p className="font-crest text-2xl tracking-[0.18em] text-[#F7DF9F]">
                        {draftCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDraftCode(generateInviteCode())}
                      className="text-[11px] font-crest tracking-[0.14em] uppercase text-[#9EB2A9] hover:text-[#F7DF9F] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      New
                    </button>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11.5px] tracking-[0.18em] uppercase font-semibold cursor-pointer"
                  >
                    Create Circle
                  </button>
                </motion.form>
              )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
