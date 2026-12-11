import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, Check, LocateFixed, MapPin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type {
  DailyWorshipLog,
  PrayerLocation,
  PrayerName,
  PrayerSchedule,
  ReminderItem,
} from '../types/deed';
import {
  CITY_PRESETS,
  PRAYER_ORDER,
  formatTime12h,
  type NextPrayerSummary,
} from '../utils/prayerTimes';

interface RemindersViewProps {
  reminders: ReminderItem[];
  prayerSchedule: PrayerSchedule;
  nextPrayer: NextPrayerSummary;
  dailyWorship: DailyWorshipLog;
  loadingLocation: boolean;
  onDetectGpsLocation: () => void;
  onSelectLocation: (loc: PrayerLocation) => void;
  onConfirmPrayer: (prayer: PrayerName) => void;
  onSyncRemindersToSolat: () => void;
  onOpenSolatAdhkar: () => void;
  onToggleReminder: (id: string) => void;
  onUpdateReminder: (id: string, patch: Partial<ReminderItem>) => void;
  onAddReminder: (item: Omit<ReminderItem, 'id'>) => void;
  onDeleteReminder: (id: string) => void;
  onTriggerTestNotification: (reminder: ReminderItem) => Promise<'native' | 'in-app'>;
}

type PermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

function getBrowserPermission(): PermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as PermissionState;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  prayerSchedule,
  nextPrayer,
  dailyWorship,
  loadingLocation,
  onDetectGpsLocation,
  onSelectLocation,
  onConfirmPrayer,
  onSyncRemindersToSolat,
  onOpenSolatAdhkar,
  onToggleReminder,
  onUpdateReminder,
  onAddReminder,
  onDeleteReminder,
  onTriggerTestNotification,
}) => {
  const [permission, setPermission] = useState<PermissionState>(() =>
    getBrowserPermission()
  );
  const [testFeedback, setTestFeedback] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCities, setShowCities] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTime, setNewTime] = useState('20:30');
  const [newPrompt, setNewPrompt] = useState(
    'Have you watered your DeedTree today? Pause for one small act of gratitude.'
  );

  useEffect(() => {
    setPermission(getBrowserPermission());
  }, []);

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result as PermissionState);
    } catch {
      setPermission(getBrowserPermission());
    }
  };

  const handleTestReminder = async (target?: ReminderItem) => {
    const activeReminder =
      target ||
      reminders.find((r) => r.enabled) ||
      reminders[0] || {
        id: 'test',
        label: 'Gentle DeedTree Nudge',
        time: '06:15',
        prompt: 'Have you watered your DeedTree today?',
        enabled: true,
        rhythmHint: 'Daily kindness',
      };

    const mode = await onTriggerTestNotification(activeReminder);
    setPermission(getBrowserPermission());
    setTestFeedback(
      mode === 'native'
        ? `Live browser notification & banner delivered for “${activeReminder.label}”.`
        : `Instant gentle nudge triggered for “${activeReminder.label}”.`
    );
    window.setTimeout(() => setTestFeedback(null), 4500);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    onAddReminder({
      label: newLabel.trim(),
      time: newTime,
      prompt: newPrompt.trim() || 'Have you watered your DeedTree today?',
      enabled: true,
      rhythmHint: 'Custom gentle nudge',
    });
    setNewLabel('');
    setShowAddForm(false);
  };

  return (
    <div className="h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#06120F] relative pt-24 pb-28 lg:pb-16 px-5 sm:px-12 lg:pl-56 lg:pr-16">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 10%, rgba(232, 188, 100, 0.14) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-4xl space-y-10">
        {/* Chapter Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2.5">
            <p className="font-crest text-[10.5px] tracking-[0.3em] uppercase text-[#E8BC64]">
              Chapter IV · Celestial Cadence
            </p>
            <h1 className="font-display text-5xl sm:text-6xl font-normal text-[#F2ECE0] leading-none">
              Gentle Reminders
            </h1>
            <p className="font-editorial italic text-[18px] text-[#9EB2A9]">
              Soft prayer-rhythm invitations across the day — never loud alarms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              onClick={() => handleTestReminder()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E8BC64] hover:bg-[#F7DF9F] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5" />
              Test Reminder Now
            </button>
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-crest tracking-[0.16em] uppercase text-[#C4D3CC] hover:text-[#F7DF9F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </header>

        {/* BESPOKE CELESTIAL SOLAT HORIZON ARC (Live Local Prayer Times + 1-Tap Confirmation) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#E8BC64] flex items-center gap-1.5">
                <MapPin className="w-3 h-3" />
                <span>
                  {prayerSchedule.location.city}
                  {prayerSchedule.location.country ? `, ${prayerSchedule.location.country}` : ''}
                </span>
                <span className="opacity-40">·</span>
                <span className="text-[#5AD1A4]">
                  Next: {nextPrayer.nextName} {formatTime12h(nextPrayer.nextTime)} ({nextPrayer.countdownLabel})
                </span>
              </p>
              <p className="font-editorial italic text-[14.5px] text-[#9EB2A9]">
                Tap any Solat star on the horizon to confirm your prayer ({dailyWorship.confirmedPrayers.length}/5 today).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[10.5px] font-crest tracking-[0.14em] uppercase">
              <button
                type="button"
                onClick={onDetectGpsLocation}
                disabled={loadingLocation}
                className="inline-flex items-center gap-1 text-[#5AD1A4] hover:text-[#F7DF9F] cursor-pointer disabled:opacity-50"
              >
                <LocateFixed className="w-3 h-3" />
                {loadingLocation ? 'Locating…' : 'Use GPS'}
              </button>
              <span className="opacity-30">·</span>
              <button
                type="button"
                onClick={() => setShowCities((v) => !v)}
                className="text-[#B5C4BC] hover:text-[#F7DF9F] cursor-pointer"
              >
                City
              </button>
              <span className="opacity-30">·</span>
              <button
                type="button"
                onClick={() => {
                  onSyncRemindersToSolat();
                  setTestFeedback(
                    `Synced all 5 daily Solat & Adhkar reminders to ${prayerSchedule.location.city} times.`
                  );
                  window.setTimeout(() => setTestFeedback(null), 4000);
                }}
                className="inline-flex items-center gap-1 text-[#E8BC64] hover:text-[#F7DF9F] cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Sync to Solat Times
              </button>
              <span className="opacity-30">·</span>
              <button
                type="button"
                onClick={onOpenSolatAdhkar}
                className="text-[#F7DF9F] underline underline-offset-4 cursor-pointer"
              >
                Adhkar
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showCities && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden flex flex-wrap gap-2 py-2"
              >
                {CITY_PRESETS.map((preset) => (
                  <button
                    key={preset.city}
                    type="button"
                    onClick={() => {
                      onSelectLocation({
                        city: preset.city,
                        country: preset.country,
                        lat: preset.lat,
                        lng: preset.lng,
                        source: 'city',
                      });
                      setShowCities(false);
                    }}
                    className={`px-3 py-1 text-[11px] border cursor-pointer transition-colors ${
                      prayerSchedule.location.city.toLowerCase() ===
                      preset.city.toLowerCase()
                        ? 'border-[#E8BC64] bg-[#E8BC64]/15 text-[#F7DF9F]'
                        : 'border-white/15 text-[#9EB2A9] hover:text-[#F2ECE0]'
                    }`}
                  >
                    {preset.city}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative py-3">
            <svg viewBox="0 0 760 124" className="w-full h-auto overflow-visible">
              <path
                d="M24 94 Q380 -18 736 94"
                fill="none"
                stroke="rgba(232, 188, 100, 0.28)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <line
                x1="24"
                y1="94"
                x2="736"
                y2="94"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="1"
              />
              {PRAYER_ORDER.map((prayer, idx) => {
                const t = 0.08 + (idx / (PRAYER_ORDER.length - 1)) * 0.84;
                const x = 24 + t * 712;
                const inv = 1 - t;
                const y = inv * inv * 94 + 2 * inv * t * -18 + t * t * 94;
                const confirmed = dailyWorship.confirmedPrayers.includes(prayer);
                const isNext = nextPrayer.nextName === prayer;

                return (
                  <g
                    key={prayer}
                    className="cursor-pointer"
                    onClick={() => onConfirmPrayer(prayer)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={confirmed ? 14 : isNext ? 11 : 7}
                      fill={
                        confirmed
                          ? 'rgba(232,188,100,0.22)'
                          : isNext
                          ? 'rgba(90,209,164,0.22)'
                          : 'transparent'
                      }
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={4.8}
                      fill={
                        confirmed
                          ? '#F7DF9F'
                          : isNext
                          ? '#5AD1A4'
                          : '#536A61'
                      }
                    />
                    <text
                      x={x}
                      y={y + 22}
                      textAnchor="middle"
                      fill={confirmed ? '#F7DF9F' : isNext ? '#5AD1A4' : '#B5C4BC'}
                      fontSize="11"
                      fontFamily="Cinzel, Georgia, serif"
                      letterSpacing="1.4"
                    >
                      {prayer.toUpperCase()}
                    </text>
                    <text
                      x={x}
                      y={y + 37}
                      textAnchor="middle"
                      fill="#8EA49B"
                      fontSize="10.5"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {prayerSchedule.timings[prayer]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Browser Notification Status Line */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#8EA49B]">
          <span>
            Browser Notification API:{' '}
            <strong className="text-[#F2ECE0] font-medium">
              {permission === 'granted'
                ? 'Active'
                : permission === 'denied'
                ? 'Muted in OS Settings'
                : 'Ready to Enable'}
            </strong>
          </span>
          {permission === 'default' && (
            <button
              onClick={handleRequestPermission}
              className="text-[11px] font-crest tracking-[0.16em] uppercase text-[#E8BC64] underline underline-offset-4 cursor-pointer"
            >
              Allow Browser Notifications
            </button>
          )}
          {permission === 'granted' && (
            <span className="inline-flex items-center gap-1 text-[#5AD1A4] text-[12px]">
              <Check className="w-3.5 h-3.5" /> Connected
            </span>
          )}
        </div>

        <AnimatePresence>
          {testFeedback && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="border-l-2 border-[#5AD1A4] pl-4 py-1 text-[13.5px] text-[#A2F0D1]"
            >
              {testFeedback}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Add Custom Nudge */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateCustom}
              className="overflow-hidden border border-[#E8BC64]/25 bg-[#0A1B16]/85 p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                    Rhythm Title
                  </label>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Nightly Reflection after Isha"
                    className="w-full bg-transparent border-b border-white/25 py-1.5 text-[14.5px] text-[#F2ECE0] focus:outline-none focus:border-[#E8BC64]"
                    required
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-crest tracking-[0.2em] uppercase text-[#E8BC64]/80 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-transparent border-b border-white/25 py-1.5 text-[15px] text-[#F2ECE0] tabular-nums [color-scheme:dark] focus:outline-none"
                    required
                  />
                </div>
                <div className="sm:col-span-4 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#E8BC64] text-[#06120F] font-crest text-[11px] tracking-[0.16em] uppercase font-semibold cursor-pointer"
                  >
                    Save Nudge
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                className="w-full bg-transparent border-b border-white/15 py-1.5 font-editorial italic text-[16px] text-[#C4D3CC] focus:outline-none focus:border-[#E8BC64]"
              />
            </motion.form>
          )}
        </AnimatePresence>

        {/* OPEN-MARGIN HORIZONTAL RHYTHM ROWS (Zero Dark Bento Cards!) */}
        <div className="divide-y divide-white/10 border-t border-white/10">
          {reminders.map((rem) => (
            <div
              key={rem.id}
              className={`py-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-start transition-opacity ${
                rem.enabled ? 'opacity-100' : 'opacity-45'
              }`}
            >
              {/* Left: Large Serif Time */}
              <div className="md:col-span-3">
                <input
                  type="time"
                  value={rem.time}
                  onChange={(e) => onUpdateReminder(rem.id, { time: e.target.value })}
                  aria-label={`${rem.label} time`}
                  className="bg-transparent font-display text-4xl text-[#F7DF9F] tabular-nums focus:outline-none [color-scheme:dark]"
                />
                <p className="text-[10px] font-crest tracking-[0.2em] uppercase text-[#748B82] mt-1">
                  {rem.rhythmHint}
                </p>
              </div>

              {/* Center: Title & Custom Editable Whisper */}
              <div className="md:col-span-7 space-y-1.5">
                <h2 className="font-display text-3xl text-[#F2ECE0] leading-tight">
                  {rem.label}
                </h2>
                <textarea
                  rows={2}
                  value={rem.prompt}
                  onChange={(e) => onUpdateReminder(rem.id, { prompt: e.target.value })}
                  className="w-full bg-transparent font-editorial italic text-[16.5px] text-[#B5C4BC] focus:text-[#F2ECE0] leading-relaxed focus:outline-none resize-none"
                />
              </div>

              {/* Right: Toggle + Test */}
              <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={rem.enabled}
                  aria-label={`Toggle ${rem.label}`}
                  onClick={() => onToggleReminder(rem.id)}
                  className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                    rem.enabled ? 'bg-[#E8BC64]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#06120F] transition-transform ${
                      rem.enabled ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleTestReminder(rem)}
                    className="text-[10.5px] font-crest tracking-[0.14em] uppercase text-[#5AD1A4] hover:text-[#F7DF9F] cursor-pointer"
                  >
                    Test
                  </button>
                  {reminders.length > 1 && (
                    <button
                      onClick={() => onDeleteReminder(rem.id)}
                      className="text-[#6D857C] hover:text-[#F08D77] cursor-pointer"
                      aria-label={`Delete ${rem.label}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
