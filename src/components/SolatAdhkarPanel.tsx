import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bell, Check, LocateFixed, MapPin, Moon, Sun, Sunrise } from 'lucide-react';
import { ADHKAR_COLLECTION } from '../data/botanicalData';
import type {
  AdhkarPeriod,
  DailyWorshipLog,
  PrayerLocation,
  PrayerName,
  PrayerSchedule,
} from '../types/deed';
import {
  CITY_PRESETS,
  PRAYER_ARABIC,
  PRAYER_ORDER,
  formatTime12h,
  type NextPrayerSummary,
} from '../utils/prayerTimes';

interface SolatAdhkarPanelProps {
  schedule: PrayerSchedule;
  nextPrayer: NextPrayerSummary;
  loadingLocation: boolean;
  dailyWorship: DailyWorshipLog;
  autoSyncSkyToSolat: boolean;
  onToggleAutoSyncSky: () => void;
  onDetectGpsLocation: () => void;
  onSelectLocation: (loc: PrayerLocation) => void;
  onConfirmPrayer: (prayer: PrayerName) => void;
  onSyncRemindersToSolat: () => void;
  onOpenAdhkarTab: (period: AdhkarPeriod) => void;
}

export const SolatAdhkarPanel: React.FC<SolatAdhkarPanelProps> = ({
  schedule,
  nextPrayer,
  loadingLocation,
  dailyWorship,
  autoSyncSkyToSolat,
  onToggleAutoSyncSky,
  onDetectGpsLocation,
  onSelectLocation,
  onConfirmPrayer,
  onSyncRemindersToSolat,
  onOpenAdhkarTab,
}) => {
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [customCity, setCustomCity] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const [syncedNotice, setSyncedNotice] = useState(false);

  const handleCustomCitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCity.trim()) return;
    onSelectLocation({
      city: customCity.trim(),
      country: customCountry.trim() || 'World',
      source: 'city',
    });
    setCustomCity('');
    setCustomCountry('');
    setShowLocationPicker(false);
  };

  const handleSyncReminders = () => {
    onSyncRemindersToSolat();
    setSyncedNotice(true);
    window.setTimeout(() => setSyncedNotice(false), 2600);
  };

  const confirmedCount = dailyWorship.confirmedPrayers.length;

  const getAdhkarProgress = (p: AdhkarPeriod) => {
    const list = ADHKAR_COLLECTION.filter((a) => a.period === p);
    const done = list.filter(
      (item) => (dailyWorship.adhkarCounts[item.id] || 0) >= item.targetCount
    ).length;
    return { done, total: list.length };
  };

  const morningProg = getAdhkarProgress('morning');
  const eveningProg = getAdhkarProgress('evening');
  const afterProg = getAdhkarProgress('after_solat');

  return (
    <div className="space-y-6">
      {/* LOCATION & NEXT SOLAT HEADER */}
      <div className="border-b border-white/10 pb-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-crest text-[9.5px] tracking-[0.22em] uppercase text-[#E8BC64] flex items-center gap-1.5">
              <MapPin className="w-3 h-3" />
              <span>
                {schedule.location.city}
                {schedule.location.country ? `, ${schedule.location.country}` : ''}
              </span>
              {schedule.isLiveApi && (
                <span className="text-[#5AD1A4]">· Live</span>
              )}
            </p>
            <div className="flex items-baseline gap-2.5 mt-1">
              <h3 className="font-display text-[32px] text-[#F2ECE0] leading-none">
                {nextPrayer.nextName}{' '}
                <span className="text-[#F7DF9F] tabular-nums">
                  {formatTime12h(nextPrayer.nextTime)}
                </span>
              </h3>
            </div>
            <p className="font-editorial italic text-[14.5px] text-[#9EB2A9] mt-1">
              Next Solat in <span className="text-[#F7DF9F]">{nextPrayer.countdownLabel}</span>
              {schedule.hijriDate ? ` · ${schedule.hijriDate}` : ''}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onDetectGpsLocation}
              disabled={loadingLocation}
              className="inline-flex items-center gap-1.5 text-[10px] font-crest tracking-[0.14em] uppercase text-[#5AD1A4] hover:text-[#F7DF9F] cursor-pointer disabled:opacity-50"
            >
              <LocateFixed className="w-3 h-3" />
              {loadingLocation ? 'Locating…' : 'Use GPS'}
            </button>
            <button
              type="button"
              onClick={() => setShowLocationPicker((v) => !v)}
              className="text-[10px] font-crest tracking-[0.14em] uppercase text-[#8EA49B] hover:text-[#F2ECE0] underline underline-offset-4 cursor-pointer"
            >
              {showLocationPicker ? 'Close City' : 'Change City'}
            </button>
          </div>
        </div>

        {/* Collapsible City Picker */}
        <AnimatePresence>
          {showLocationPicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border border-[#E8BC64]/25 bg-[#0A1B16]/85 p-4 space-y-3"
            >
              <div className="flex flex-wrap gap-2">
                {CITY_PRESETS.map((preset) => {
                  const active =
                    schedule.location.city.toLowerCase() ===
                    preset.city.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={preset.city}
                      onClick={() => {
                        onSelectLocation({
                          city: preset.city,
                          country: preset.country,
                          lat: preset.lat,
                          lng: preset.lng,
                          source: 'city',
                        });
                        setShowLocationPicker(false);
                      }}
                      className={`px-2.5 py-1 text-[11px] border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E8BC64] bg-[#E8BC64]/15 text-[#F7DF9F]'
                          : 'border-white/12 text-[#9EB2A9] hover:text-[#F2ECE0]'
                      }`}
                    >
                      {preset.city}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleCustomCitySubmit} className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="City (e.g. Abuja)"
                  className="flex-1 min-w-0 bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-1 text-[12.5px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none"
                />
                <input
                  type="text"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                  placeholder="Country"
                  className="w-24 bg-transparent border-b border-white/20 focus:border-[#E8BC64] py-1 text-[12.5px] text-[#F2ECE0] placeholder:text-[#637B72] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-[#E8BC64] text-[#06120F] font-crest text-[10px] tracking-[0.14em] uppercase font-semibold cursor-pointer"
                >
                  Set
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Controls: Auto-Sync Sky + Sync Reminders */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={onToggleAutoSyncSky}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              autoSyncSkyToSolat ? 'text-[#5AD1A4]' : 'text-[#849B92] hover:text-[#F2ECE0]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                autoSyncSkyToSolat
                  ? 'bg-[#5AD1A4] shadow-[0_0_8px_#5AD1A4]'
                  : 'border border-white/35'
              }`}
            />
            <span>Auto-sync Sanctuary Sky to Solat</span>
          </button>

          <button
            type="button"
            onClick={handleSyncReminders}
            className="inline-flex items-center gap-1 text-[10px] font-crest tracking-[0.14em] uppercase text-[#E8BC64] hover:text-[#F7DF9F] cursor-pointer"
          >
            {syncedNotice ? (
              <>
                <Check className="w-3 h-3 text-[#5AD1A4]" />
                <span className="text-[#5AD1A4]">Reminders Synced</span>
              </>
            ) : (
              <>
                <Bell className="w-3 h-3" />
                <span>Sync Solat Reminders</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 5 DAILY SOLAT CONFIRMATIONS */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#E8BC64]">
            Today’s 5 Solat · {confirmedCount} / 5 Confirmed
          </p>
          <span className="text-[11px] text-[#7D948B]">Tap to confirm (+10 pts)</span>
        </div>

        <div className="divide-y divide-white/[0.08] border-t border-b border-white/10">
          {PRAYER_ORDER.map((prayer) => {
            const confirmed = dailyWorship.confirmedPrayers.includes(prayer);
            const isNext = nextPrayer.nextName === prayer;
            const time24 = schedule.timings[prayer];

            return (
              <button
                type="button"
                key={prayer}
                onClick={() => onConfirmPrayer(prayer)}
                className={`w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group ${
                  confirmed
                    ? 'text-[#F2ECE0]'
                    : isNext
                    ? 'text-[#F7DF9F]'
                    : 'text-[#B5C4BC] hover:text-[#F2ECE0]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                      confirmed
                        ? 'border-[#E8BC64] bg-[#E8BC64] text-[#06120F] shadow-[0_0_12px_rgba(232,188,100,0.65)]'
                        : isNext
                        ? 'border-[#E8BC64]/80 text-[#F7DF9F]'
                        : 'border-white/20 group-hover:border-[#E8BC64]/60'
                    }`}
                  >
                    {confirmed && <Check className="w-3 h-3 stroke-[2.6]" />}
                  </span>

                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-[22px] leading-none">
                      {prayer}
                    </span>
                    <span className="font-arabic text-[15px] text-[#E8BC64]/85">
                      {PRAYER_ARABIC[prayer]}
                    </span>
                    {isNext && !confirmed && (
                      <span className="font-crest text-[8.5px] tracking-[0.16em] uppercase text-[#5AD1A4]">
                        Next
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[12.5px] tabular-nums text-[#9EB2A9]">
                    {formatTime12h(time24)}
                  </span>
                  <span
                    className={`font-crest text-[9.5px] tracking-[0.14em] uppercase ${
                      confirmed ? 'text-[#5AD1A4]' : 'text-[#748B82] group-hover:text-[#F7DF9F]'
                    }`}
                  >
                    {confirmed ? 'Prayed' : 'Confirm'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPANION SHORTCUTS INTO THE DEDICATED ADHKAR TAB */}
      <div className="space-y-2.5 pt-1">
        <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#8EA49B]">
          Daily Adhkar Companion
        </p>
        <div className="divide-y divide-white/[0.08] border-t border-b border-white/10">
          {[
            {
              id: 'morning' as const,
              label: 'Morning Adhkar',
              arabic: 'أذكار الصباح',
              prog: morningProg,
              icon: <Sunrise className="w-3.5 h-3.5 text-[#E8BC64]" />,
            },
            {
              id: 'evening' as const,
              label: 'Evening Adhkar',
              arabic: 'أذكار المساء',
              prog: eveningProg,
              icon: <Moon className="w-3.5 h-3.5 text-[#E8BC64]" />,
            },
            {
              id: 'after_solat' as const,
              label: 'After-Solat Adhkar',
              arabic: 'أذكار بعد الصلاة',
              prog: afterProg,
              icon: <Sun className="w-3.5 h-3.5 text-[#5AD1A4]" />,
            },
          ].map((row) => (
            <button
              type="button"
              key={row.id}
              onClick={() => onOpenAdhkarTab(row.id)}
              className="w-full py-3 flex items-center justify-between gap-3 text-left hover:text-[#F7DF9F] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                {row.icon}
                <span className="font-display text-[20px] text-[#F2ECE0] group-hover:text-[#F7DF9F] leading-none">
                  {row.label}
                </span>
                <span className="font-arabic text-[14px] text-[#E8BC64]/80">
                  {row.arabic}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] tabular-nums text-[#8EA49B]">
                <span className={row.prog.done === row.prog.total ? 'text-[#5AD1A4]' : ''}>
                  {row.prog.done}/{row.prog.total}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E8BC64] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
