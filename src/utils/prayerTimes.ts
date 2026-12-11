import type {
  AdhkarPeriod,
  DailyWorshipLog,
  HijriDateParts,
  PrayerLocation,
  PrayerName,
  PrayerSchedule,
  PrayerTimingsMap,
  ReminderItem,
  SkyMode,
} from '../types/deed';

export const PRAYER_ORDER: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PRAYER_ARABIC: Record<PrayerName, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export interface CityPreset {
  city: string;
  country: string;
  lat: number;
  lng: number;
  fallbackTimings: PrayerTimingsMap;
}

export const CITY_PRESETS: CityPreset[] = [
  {
    city: 'Lagos',
    country: 'Nigeria',
    lat: 6.5244,
    lng: 3.3792,
    fallbackTimings: {
      Fajr: '05:32',
      Dhuhr: '12:41',
      Asr: '16:04',
      Maghrib: '18:36',
      Isha: '19:48',
    },
  },
  {
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5072,
    lng: -0.1276,
    fallbackTimings: {
      Fajr: '06:04',
      Dhuhr: '11:58',
      Asr: '13:48',
      Maghrib: '15:54',
      Isha: '17:42',
    },
  },
  {
    city: 'New York',
    country: 'United States',
    lat: 40.7128,
    lng: -74.006,
    fallbackTimings: {
      Fajr: '05:48',
      Dhuhr: '11:52',
      Asr: '14:15',
      Maghrib: '16:31',
      Isha: '17:58',
    },
  },
  {
    city: 'Toronto',
    country: 'Canada',
    lat: 43.6532,
    lng: -79.3832,
    fallbackTimings: {
      Fajr: '06:09',
      Dhuhr: '12:14',
      Asr: '14:26',
      Maghrib: '16:43',
      Isha: '18:14',
    },
  },
  {
    city: 'Dubai',
    country: 'UAE',
    lat: 25.2048,
    lng: 55.2708,
    fallbackTimings: {
      Fajr: '05:34',
      Dhuhr: '12:16',
      Asr: '15:18',
      Maghrib: '17:32',
      Isha: '18:52',
    },
  },
  {
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    lat: 3.139,
    lng: 101.6869,
    fallbackTimings: {
      Fajr: '05:56',
      Dhuhr: '13:09',
      Asr: '16:31',
      Maghrib: '19:03',
      Isha: '20:17',
    },
  },
  {
    city: 'Makkah',
    country: 'Saudi Arabia',
    lat: 21.4225,
    lng: 39.8262,
    fallbackTimings: {
      Fajr: '05:26',
      Dhuhr: '12:19',
      Asr: '15:28',
      Maghrib: '17:44',
      Isha: '19:14',
    },
  },
];

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function cleanTimeString(raw: string): string {
  // AlAdhan returns "05:32 (WAT)" or "05:32"
  const match = raw.match(/(\d{1,2}:\d{2})/);
  if (!match) return '05:30';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return hhmm;
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h}:${String(mRaw).padStart(2, '0')} ${period}`;
}

export function inferDefaultLocation(): PrayerLocation {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lower = tz.toLowerCase();
    if (lower.includes('lagos') || lower.includes('africa')) {
      return { city: 'Lagos', country: 'Nigeria', lat: 6.5244, lng: 3.3792, source: 'estimated' };
    }
    if (lower.includes('london') || lower.includes('europe')) {
      return { city: 'London', country: 'United Kingdom', lat: 51.5072, lng: -0.1276, source: 'estimated' };
    }
    if (lower.includes('toronto')) {
      return { city: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, source: 'estimated' };
    }
    if (lower.includes('dubai') || lower.includes('riyadh')) {
      return { city: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, source: 'estimated' };
    }
    if (lower.includes('kuala') || lower.includes('singapore')) {
      return { city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, source: 'estimated' };
    }
    if (lower.includes('new_york') || lower.includes('america')) {
      return { city: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, source: 'estimated' };
    }
  } catch {
    // ignore
  }
  return { city: 'Lagos', country: 'Nigeria', lat: 6.5244, lng: 3.3792, source: 'estimated' };
}

export interface HijriMonthMeta {
  month: number;
  name: string;
  arabic: string;
  isSacred: boolean;
  seasonNote: string;
  specialDays: number[];
  specialLabel: (day: number) => string | null;
}

export const HIJRI_MONTHS: Record<number, HijriMonthMeta> = {
  1: {
    month: 1,
    name: 'Muharram',
    arabic: 'مُحَرَّم',
    isSacred: true,
    seasonNote: 'Sacred New Hijri Year · Tasu’a & Ashura (9–10) · Ayyam al-Bid (13–15)',
    specialDays: [9, 10, 13, 14, 15],
    specialLabel: (d) =>
      d === 10 ? 'Day of Ashura' : d === 9 ? 'Tasu’a' : 'Ayyam al-Bid (White Day)',
  },
  2: {
    month: 2,
    name: 'Safar',
    arabic: 'صَفَر',
    isSacred: false,
    seasonNote: 'Lunar Cycle of Steadfastness · Ayyam al-Bid (13–15)',
    specialDays: [13, 14, 15],
    specialLabel: () => 'Ayyam al-Bid (White Day)',
  },
  3: {
    month: 3,
    name: 'Rabi’ al-Awwal',
    arabic: 'رَبِيع الأَوَّل',
    isSacred: false,
    seasonNote: 'Month of Prophetic Mercy & Salawat · Ayyam al-Bid (13–15)',
    specialDays: [12, 13, 14, 15],
    specialLabel: (d) => (d === 12 ? 'Prophetic Reflection' : 'Ayyam al-Bid (White Day)'),
  },
  4: {
    month: 4,
    name: 'Rabi’ al-Thani',
    arabic: 'رَبِيع الثَّانِي',
    isSacred: false,
    seasonNote: 'Season of Quiet Growth · Ayyam al-Bid (13–15)',
    specialDays: [13, 14, 15],
    specialLabel: () => 'Ayyam al-Bid (White Day)',
  },
  5: {
    month: 5,
    name: 'Jumada al-Ula',
    arabic: 'جُمَادَىٰ الأُولَىٰ',
    isSacred: false,
    seasonNote: 'Steadiness Through Every Season · Ayyam al-Bid (13–15)',
    specialDays: [13, 14, 15],
    specialLabel: () => 'Ayyam al-Bid (White Day)',
  },
  6: {
    month: 6,
    name: 'Jumada al-Akhirah',
    arabic: 'جُمَادَىٰ الآخِرَة',
    isSacred: false,
    seasonNote: 'Preparing for the Sacred Months · Ayyam al-Bid (13–15)',
    specialDays: [13, 14, 15],
    specialLabel: () => 'Ayyam al-Bid (White Day)',
  },
  7: {
    month: 7,
    name: 'Rajab',
    arabic: 'رَجَب',
    isSacred: true,
    seasonNote: 'Sacred Month of Planting Seeds · Ayyam al-Bid (13–15) · Preparing the Heart for Ramadan',
    specialDays: [13, 14, 15, 27],
    specialLabel: (d) =>
      d === 27 ? 'Isra’ & Mi’raj Reflection' : 'Ayyam al-Bid (White Day)',
  },
  8: {
    month: 8,
    name: 'Sha’ban',
    arabic: 'شَعْبَان',
    isSacred: false,
    seasonNote: 'Month of Watering & Raising Deeds · Ayyam al-Bid (13–15) · Threshold of Ramadan',
    specialDays: [13, 14, 15],
    specialLabel: (d) =>
      d === 15 ? 'Mid-Sha’ban & White Day' : 'Ayyam al-Bid (White Day)',
  },
  9: {
    month: 9,
    name: 'Ramadan',
    arabic: 'رَمَضَان',
    isSacred: false,
    seasonNote: 'Mercy (1–10) · Forgiveness (11–20) · Laylatul Qadr Sanctuary (21–30)',
    specialDays: [21, 23, 25, 27, 29],
    specialLabel: () => 'Odd Night of the Last Ten (Laylatul Qadr)',
  },
  10: {
    month: 10,
    name: 'Shawwal',
    arabic: 'شَوَّال',
    isSacred: false,
    seasonNote: 'Eid al-Fitr & Six Days of Steadfastness · Ayyam al-Bid (13–15)',
    specialDays: [1, 13, 14, 15],
    specialLabel: (d) => (d === 1 ? 'Eid al-Fitr' : 'Ayyam al-Bid (White Day)'),
  },
  11: {
    month: 11,
    name: 'Dhul Qi’dah',
    arabic: 'ذُو القَعْدَة',
    isSacred: true,
    seasonNote: 'Sacred Month of Sanctuary & Truce · Ayyam al-Bid (13–15)',
    specialDays: [13, 14, 15],
    specialLabel: () => 'Ayyam al-Bid (White Day)',
  },
  12: {
    month: 12,
    name: 'Dhul Hijjah',
    arabic: 'ذُو الحِجَّة',
    isSacred: true,
    seasonNote: 'Best 10 Days of the Year (1–10) · Day of Arafah (9) · Eid al-Adha (10)',
    specialDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    specialLabel: (d) =>
      d === 9
        ? 'Day of Arafah'
        : d === 10
        ? 'Eid al-Adha'
        : 'Blessed First Ten Days of Dhul Hijjah',
  },
};

export function getHijriPartsFromIntl(date = new Date()): HijriDateParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value || 1448);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 30) {
      return { day, month, year, daysInMonth: 30 };
    }
  } catch {
    // Fallback if runtime lacks islamic-umalqura ICU data
  }
  return { day: 1, month: 7, year: 1448, daysInMonth: 30 };
}

export function getHijriMonthDisplay(parts?: HijriDateParts, now = new Date()) {
  const resolved = parts || getHijriPartsFromIntl(now);
  const meta = HIJRI_MONTHS[resolved.month] || HIJRI_MONTHS[7];
  return {
    ...resolved,
    meta,
    formattedDate: `${resolved.day} ${meta.name} ${resolved.year} AH`,
  };
}

export function getFallbackSchedule(location: PrayerLocation): PrayerSchedule {
  const preset =
    CITY_PRESETS.find(
      (p) => p.city.toLowerCase() === location.city.trim().toLowerCase()
    ) || CITY_PRESETS[0];
  const hijri = getHijriPartsFromIntl();
  const display = getHijriMonthDisplay(hijri);

  return {
    location,
    timings: preset.fallbackTimings,
    hijriDate: display.formattedDate,
    hijri,
    fetchedDate: getTodayDateKey(),
    isLiveApi: false,
  };
}

export async function fetchPrayerSchedule(
  location: PrayerLocation
): Promise<PrayerSchedule> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);

  try {
    let url = '';
    if (typeof location.lat === 'number' && typeof location.lng === 'number' && location.source === 'gps') {
      url = `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(
        location.lat
      )}&longitude=${encodeURIComponent(location.lng)}&method=2`;
    } else {
      url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
        location.city
      )}&country=${encodeURIComponent(location.country || 'Nigeria')}&method=2`;
    }

    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('AlAdhan API unavailable');
    const json = (await res.json()) as {
      data?: {
        timings?: Record<string, string>;
        date?: {
          hijri?: {
            day?: string;
            month?: { number?: number; en?: string; days?: number };
            year?: string;
          };
        };
      };
    };

    const t = json?.data?.timings;
    if (!t?.Fajr || !t?.Dhuhr || !t?.Asr || !t?.Maghrib || !t?.Isha) {
      throw new Error('Incomplete timings');
    }

    const hijriRaw = json?.data?.date?.hijri;
    const parsedDay = Number(hijriRaw?.day);
    const parsedMonth = Number(hijriRaw?.month?.number);
    const parsedYear = Number(hijriRaw?.year);
    const parsedDays = Number(hijriRaw?.month?.days) || 30;
    const hijri: HijriDateParts =
      parsedDay >= 1 && parsedMonth >= 1 && parsedMonth <= 12 && parsedYear > 1400
        ? {
            day: parsedDay,
            month: parsedMonth,
            year: parsedYear,
            daysInMonth: parsedDays === 29 ? 29 : 30,
          }
        : getHijriPartsFromIntl();
    const hijriDisplay = getHijriMonthDisplay(hijri);

    return {
      location,
      timings: {
        Fajr: cleanTimeString(t.Fajr),
        Dhuhr: cleanTimeString(t.Dhuhr),
        Asr: cleanTimeString(t.Asr),
        Maghrib: cleanTimeString(t.Maghrib),
        Isha: cleanTimeString(t.Isha),
      },
      hijriDate: hijriDisplay.formattedDate,
      hijri,
      fetchedDate: getTodayDateKey(),
      isLiveApi: true,
    };
  } catch {
    return getFallbackSchedule(location);
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function detectBrowserLocation(): Promise<PrayerLocation | null> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return null;
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          city: 'Your Local Sky',
          country: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        });
      },
      () => resolve(null),
      { timeout: 5000, maximumAge: 600000 }
    );
  });
}

export interface NextPrayerSummary {
  nextName: PrayerName;
  nextTime: string;
  minutesUntil: number;
  countdownLabel: string;
  currentPrayer: PrayerName;
  activeSkyMode: SkyMode;
  recommendedAdhkar: AdhkarPeriod;
}

export function computeNextPrayer(
  timings: PrayerTimingsMap,
  now = new Date()
): NextPrayerSummary {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const fajr = timeToMinutes(timings.Fajr);
  const dhuhr = timeToMinutes(timings.Dhuhr);
  const asr = timeToMinutes(timings.Asr);
  const maghrib = timeToMinutes(timings.Maghrib);
  const isha = timeToMinutes(timings.Isha);

  let nextName: PrayerName = 'Fajr';
  let minutesUntil = fajr + 24 * 60 - nowMins;
  let currentPrayer: PrayerName = 'Isha';

  const entries: { name: PrayerName; mins: number }[] = [
    { name: 'Fajr', mins: fajr },
    { name: 'Dhuhr', mins: dhuhr },
    { name: 'Asr', mins: asr },
    { name: 'Maghrib', mins: maghrib },
    { name: 'Isha', mins: isha },
  ];

  for (let i = 0; i < entries.length; i++) {
    if (nowMins < entries[i].mins) {
      nextName = entries[i].name;
      minutesUntil = entries[i].mins - nowMins;
      currentPrayer = i === 0 ? 'Isha' : entries[i - 1].name;
      break;
    }
  }

  const hrs = Math.floor(minutesUntil / 60);
  const mins = minutesUntil % 60;
  const countdownLabel =
    hrs > 0 ? `${hrs}h ${mins}m` : mins <= 1 ? 'now' : `${mins}m`;

  let activeSkyMode: SkyMode = 'isha';
  if (nowMins >= fajr && nowMins < fajr + 120) {
    activeSkyMode = 'fajr';
  } else if (nowMins >= fajr + 120 && nowMins < asr) {
    activeSkyMode = 'sunlit';
  } else if (nowMins >= asr && nowMins < maghrib + 15) {
    activeSkyMode = 'asr';
  } else {
    activeSkyMode = 'isha';
  }

  const recommendedAdhkar: AdhkarPeriod =
    nowMins >= fajr && nowMins < dhuhr ? 'morning' : 'evening';

  return {
    nextName,
    nextTime: timings[nextName],
    minutesUntil,
    countdownLabel,
    currentPrayer,
    activeSkyMode,
    recommendedAdhkar,
  };
}

export interface TimeCheckInPrompt {
  id: string;
  eyebrow: string;
  question: string;
  arabicHint?: string;
  primaryLabel: string;
  secondaryLabel?: string;
  kind: 'waking_up' | 'solat' | 'adhkar' | 'before_sleep' | 'micro_deed';
  prayer?: PrayerName;
  adhkarPeriod?: AdhkarPeriod;
  points: number;
}

/**
 * Generates an ordered list of gentle, time-correlated spiritual check-ins
 * based on the user's real local clock, local Solat schedule, and what they
 * have already confirmed today.
 */
export function getTimeCorrelatedCheckIns(
  timings: PrayerTimingsMap,
  worship: DailyWorshipLog,
  now = new Date()
): TimeCheckInPrompt[] {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const fajr = timeToMinutes(timings.Fajr);
  const dhuhr = timeToMinutes(timings.Dhuhr);
  const asr = timeToMinutes(timings.Asr);
  const maghrib = timeToMinutes(timings.Maghrib);
  const isha = timeToMinutes(timings.Isha);
  const clockLabel = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const queue: TimeCheckInPrompt[] = [];

  // 1. Waking up gratitude (Alhamdulillahil-ladhi ahyana...) — mornings & anytime until confirmed
  if (!worship.wokeUpThanked && nowMins >= 4 * 60 && nowMins < maghrib) {
    queue.push({
      id: 'checkin-wakeup',
      eyebrow: `Morning Gratitude · ${clockLabel}`,
      question: 'Have you thanked Allah for waking up today?',
      arabicHint: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
      primaryLabel: 'Yes, Alhamdulillah (+5)',
      secondaryLabel: 'Read Dua',
      kind: 'waking_up',
      adhkarPeriod: 'morning',
      points: 5,
    });
  }

  // 2. Current & recently entered Solat check-ins (most recent entered prayer first!)
  const enteredPrayers = (
    [
      { name: 'Isha', mins: isha },
      { name: 'Maghrib', mins: maghrib },
      { name: 'Asr', mins: asr },
      { name: 'Dhuhr', mins: dhuhr },
      { name: 'Fajr', mins: fajr },
    ] as { name: PrayerName; mins: number }[]
  ).filter((p) => nowMins >= p.mins);

  for (const p of enteredPrayers) {
    if (!worship.confirmedPrayers.includes(p.name)) {
      queue.push({
        id: `checkin-solat-${p.name}`,
        eyebrow: `${p.name} Time · ${formatTime12h(timings[p.name])}`,
        question: `Have you prayed ${p.name} today?`,
        primaryLabel: `Yes, Prayed ${p.name} (+10)`,
        secondaryLabel: 'Open Solat',
        kind: 'solat',
        prayer: p.name,
        points: 10,
      });
    }
  }

  // 3. Time-correlated Morning Adhkar (Fajr -> Asr) or Evening Adhkar (Asr -> midnight)
  if (
    nowMins >= fajr &&
    nowMins < asr &&
    !worship.completedAdhkarPeriods.includes('morning')
  ) {
    queue.push({
      id: 'checkin-adhkar-morning',
      eyebrow: `Morning Shield · ${clockLabel}`,
      question: 'Have you recited your Morning Adhkar today?',
      primaryLabel: 'Begin Morning Adhkar →',
      secondaryLabel: 'Already Recited (+20)',
      kind: 'adhkar',
      adhkarPeriod: 'morning',
      points: 20,
    });
  } else if (
    (nowMins >= asr || nowMins < fajr) &&
    !worship.completedAdhkarPeriods.includes('evening')
  ) {
    queue.push({
      id: 'checkin-adhkar-evening',
      eyebrow: `Evening Shield · ${clockLabel}`,
      question: 'Have you recited your Evening Adhkar?',
      primaryLabel: 'Begin Evening Adhkar →',
      secondaryLabel: 'Already Recited (+20)',
      kind: 'adhkar',
      adhkarPeriod: 'evening',
      points: 20,
    });
  }

  // 4. Before-Sleep Gratitude & Protection (after Isha)
  if (!worship.sleptThanked && (nowMins >= isha || nowMins < 3 * 60)) {
    queue.push({
      id: 'checkin-sleep',
      eyebrow: `Night Stillness · ${clockLabel}`,
      question: 'Before resting, thank Allah for today & recite Bismika Allahumma amutu wa ahya?',
      arabicHint: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      primaryLabel: 'Seal Night with Gratitude (+5)',
      secondaryLabel: 'Evening Adhkar',
      kind: 'before_sleep',
      adhkarPeriod: 'evening',
      points: 5,
    });
  }

  return queue;
}

export function buildSolatReminders(
  timings: PrayerTimingsMap,
  cityLabel: string
): ReminderItem[] {
  return [
    {
      id: 'solat-wakeup',
      label: `Waking Up Gratitude (${cityLabel})`,
      time: timings.Fajr,
      prompt: 'Alhamdulillahil-ladhi ahyana ba’da ma amatana — thank Allah for a new day of life and plant your first seed.',
      enabled: true,
      rhythmHint: 'Upon Waking · Gratitude',
    },
    {
      id: 'solat-fajr',
      label: `Fajr & Morning Adhkar (${cityLabel})`,
      time: timings.Fajr,
      prompt: 'Fajr has entered. Confirm your prayer and recite your complete Morning Adhkar.',
      enabled: true,
      rhythmHint: 'Dawn · Morning Adhkar',
    },
    {
      id: 'solat-dhuhr',
      label: `Dhuhr Check-in (${cityLabel})`,
      time: timings.Dhuhr,
      prompt: 'Pause for Dhuhr. Confirm your prayer and water your DeedTree with one quiet act of kindness.',
      enabled: true,
      rhythmHint: 'Midday · Renewal',
    },
    {
      id: 'solat-asr',
      label: `Asr & Evening Adhkar (${cityLabel})`,
      time: timings.Asr,
      prompt: 'Asr is here. Anchor your afternoon prayer and begin your protective Evening Adhkar.',
      enabled: true,
      rhythmHint: 'Afternoon · Evening Adhkar',
    },
    {
      id: 'solat-maghrib',
      label: `Maghrib Reflection (${cityLabel})`,
      time: timings.Maghrib,
      prompt: 'Maghrib enters at dusk. Confirm Maghrib and seal the day with gratitude or secret Sadaqah.',
      enabled: true,
      rhythmHint: 'Sunset · Gratitude',
    },
    {
      id: 'solat-isha',
      label: `Isha & Before-Sleep Seal (${cityLabel})`,
      time: timings.Isha,
      prompt: 'Isha has entered. Close your day with prayer, forgiveness, and peaceful rest upon your tree.',
      enabled: true,
      rhythmHint: 'Night · Stillness',
    },
  ];
}
