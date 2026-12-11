import type {
  AdhkarItem,
  AyahReflection,
  CircleInfo,
  DailyMicroDeed,
  DeedCategory,
  DeedEntry,
  DeedImpact,
  DeedTemplate,
  DewdropWisdom,
  GroveCompanion,
  PillarId,
  ReminderItem,
  SkyMode,
  TreeSpecies,
  TreeSpeciesId,
  TreeStage,
} from '../types/deed';

export const TREE_SPECIES: Record<TreeSpeciesId, TreeSpecies> = {
  olive: {
    id: 'olive',
    name: 'Blessed Olive',
    arabicName: 'شجرة الزيتون',
    latinName: 'Olea europaea',
    virtue: 'Enduring Light & Peace',
    description:
      'Mentioned in Surah An-Nur as a blessed tree of enduring light. Deep silver-sage canopy with ancient, resilient roots.',
    leafPalette: ['#3A624B', '#547D61', '#7A9C7E'],
    blossomColor: '#F3E9D2',
    fruitColor: '#48593A',
    fruitHighlight: '#8FA373',
    barkColor: '#695240',
    barkDark: '#47362A',
  },
  fig: {
    id: 'fig',
    name: 'Sanctuary Fig',
    arabicName: 'شجرة التين',
    latinName: 'Ficus carica',
    virtue: 'Abundant Gratitude',
    description:
      'Broad, generous shade-giving leaves and honeyed figs — a symbol of hospitality, shelter, and quiet sweetness.',
    leafPalette: ['#245C42', '#357856', '#569772'],
    blossomColor: '#EBC8B4',
    fruitColor: '#7B4657',
    fruitHighlight: '#B97888',
    barkColor: '#725A48',
    barkDark: '#4B3A2E',
  },
  pomegranate: {
    id: 'pomegranate',
    name: 'Garden Pomegranate',
    arabicName: 'شجرة الرمان',
    latinName: 'Punica granatum',
    virtue: 'Multiplying Generosity',
    description:
      'One fruit holding hundreds of ruby seeds — echoing how a single sincere deed multiplies into countless blessings.',
    leafPalette: ['#1E593F', '#2E7351', '#4C8F69'],
    blossomColor: '#D4684B',
    fruitColor: '#B84231',
    fruitHighlight: '#E38368',
    barkColor: '#634B3C',
    barkDark: '#412F25',
  },
  cedar: {
    id: 'cedar',
    name: 'Mountain Cedar',
    arabicName: 'شجرة الأرز',
    latinName: 'Cedrus libani',
    virtue: 'Unshakable Steadfastness',
    description:
      'Layered, evergreen boughs that hold steady across every season — built for quiet Istiqamah and deep reflection.',
    leafPalette: ['#1D4A3B', '#2C6350', '#4A826E'],
    blossomColor: '#E5CFA2',
    fruitColor: '#9E7847',
    fruitHighlight: '#D4AE74',
    barkColor: '#5B4333',
    barkDark: '#3A291F',
  },
};

export const TREE_STAGES: TreeStage[] = [
  {
    level: 1,
    name: 'Rooted Seed',
    arabicTitle: 'بذرة النية',
    minPoints: 0,
    poeticNote: 'Every great orchard begins with a single quiet intention beneath the soil.',
  },
  {
    level: 2,
    name: 'Young Sapling',
    arabicTitle: 'غرسة مباركة',
    minPoints: 15,
    poeticNote: 'Your first tender shoots have broken ground, reaching toward daylight.',
  },
  {
    level: 3,
    name: 'Sheltering Bough',
    arabicTitle: 'شجرة نامية',
    minPoints: 45,
    poeticNote: 'Steady habits and charity have thickened your trunk and opened cool shade.',
  },
  {
    level: 4,
    name: 'Blossoming Canopy',
    arabicTitle: 'شجرة مزهرة',
    minPoints: 85,
    poeticNote: 'Blossoms of kindness and daily remembrance perfume your branches.',
  },
  {
    level: 5,
    name: 'Fruitful Sanctuary',
    arabicTitle: 'شجرة طيبة مثمرة',
    minPoints: 140,
    poeticNote: 'Roots firm in the earth, canopy in the sky — yielding fruit in every season.',
  },
];

export interface PillarMeta {
  id: PillarId;
  name: string;
  anatomy: string;
  domain: string;
  tagline: string;
  color: string;
  softBg: string;
  borderColor: string;
}

export const PILLAR_META: Record<PillarId, PillarMeta> = {
  roots: {
    id: 'roots',
    name: 'Charity & Sadaqah',
    anatomy: 'Deepens Roots',
    domain: 'Social Good · LaunchGood',
    tagline: 'Generosity anchors your tree in Sadaqah Jariyah beneath the earth.',
    color: '#1D6B4A',
    softBg: '#E6F0EA',
    borderColor: '#BDD5C6',
  },
  trunk: {
    id: 'trunk',
    name: 'Worship & Rhythm',
    anatomy: 'Strengthens Trunk',
    domain: 'Ibadah · Consistency',
    tagline: 'Daily prayer, remembrance, and stillness build resilient rings of strength.',
    color: '#7A5438',
    softBg: '#F1E9DF',
    borderColor: '#D8C5B0',
  },
  leaves: {
    id: 'leaves',
    name: 'Quran & Reflection',
    anatomy: 'Unfurls Leaves',
    domain: 'Quran · Wisdom',
    tagline: 'Contemplating revelation opens fresh foliage that catches light.',
    color: '#B8862B',
    softBg: '#F7EFE0',
    borderColor: '#E3CFA6',
  },
  blossoms: {
    id: 'blossoms',
    name: 'Kindness & Care',
    anatomy: 'Blooms Fruit',
    domain: 'Community · Akhlaq',
    tagline: 'Gentle words, family ties, and quiet service blossom into sweet fruit.',
    color: '#C2593A',
    softBg: '#F7E9E3',
    borderColor: '#E5BFB2',
  },
};

export const DEED_IMPACT_META: Record<
  DeedImpact,
  {
    id: DeedImpact;
    label: string;
    shortLabel: string;
    points: number;
    treeEffect: string;
    description: string;
  }
> = {
  small: {
    id: 'small',
    label: 'Small Daily Deed',
    shortLabel: 'Small · +5',
    points: 5,
    treeEffect: 'Adds fresh leaves',
    description: 'Gentle everyday sincerity — unfurls new botanical leaves.',
  },
  medium: {
    id: 'medium',
    label: 'Medium Deed',
    shortLabel: 'Medium · +15',
    points: 15,
    treeEffect: 'Strengthens branches',
    description: 'Steady devotion or generosity — strengthens trunk & boughs.',
  },
  big: {
    id: 'big',
    label: 'Big Impact Deed',
    shortLabel: 'Big Impact · +30',
    points: 30,
    treeEffect: 'Blooms a golden fruit',
    description: 'Deep sacrifice or lasting good — blooms a luminous golden fruit.',
  },
};

export const DEED_CATEGORY_META: Record<
  DeedCategory,
  {
    id: DeedCategory;
    pillar: PillarId;
    color: string;
    softBg: string;
    borderColor: string;
    defaultSecret: boolean;
  }
> = {
  Kindness: {
    id: 'Kindness',
    pillar: 'blossoms',
    color: '#C2593A',
    softBg: '#F7E9E3',
    borderColor: '#E5BFB2',
    defaultSecret: false,
  },
  Charity: {
    id: 'Charity',
    pillar: 'roots',
    color: '#1D6B4A',
    softBg: '#E6F0EA',
    borderColor: '#BDD5C6',
    defaultSecret: true,
  },
  Family: {
    id: 'Family',
    pillar: 'blossoms',
    color: '#A94F48',
    softBg: '#F6E8E6',
    borderColor: '#E2BEB9',
    defaultSecret: false,
  },
  Community: {
    id: 'Community',
    pillar: 'leaves',
    color: '#B8862B',
    softBg: '#F7EFE0',
    borderColor: '#E3CFA6',
    defaultSecret: false,
  },
  Worship: {
    id: 'Worship',
    pillar: 'trunk',
    color: '#7A5438',
    softBg: '#F1E9DF',
    borderColor: '#D8C5B0',
    defaultSecret: false,
  },
};

export const DEWDROP_WISDOMS: DewdropWisdom[] = [
  {
    id: 'dw-sirr-1',
    quote:
      'Among those shaded by Allah on the Day when there is no shade but His is the one who gives charity so secretly that their left hand does not know what their right hand has spent.',
    source: 'Sahih al-Bukhari & Muslim',
    reflection:
      'What is hidden from people is treasured in full before Allah — your tree carries its quiet golden glow.',
    secretOnly: true,
  },
  {
    id: 'dw-sirr-2',
    quote: 'Charity given in secret extinguishes the heat of hardship and guards the heart in sincerity.',
    source: 'Prophetic Wisdom · Sadaqah Sirr',
    reflection:
      'Sincerity (Ikhlas) needs no witness. You planted light where only the Creator sees.',
    secretOnly: true,
  },
  {
    id: 'dw-small-1',
    quote:
      'The most beloved of deeds to Allah are those that are most consistent, even if they are small.',
    source: 'Sahih al-Bukhari 6464',
    reflection:
      'Quiet daily dew nourishes an orchard more deeply than a single fleeting storm.',
  },
  {
    id: 'dw-kindness-1',
    quote: 'Do not belittle any good deed, even meeting your brother with a cheerful face.',
    source: 'Sahih Muslim 2626',
    reflection: 'Small warmth softens heavy days in ways we rarely get to see.',
    categoryHint: 'Kindness',
  },
  {
    id: 'dw-charity-1',
    quote: 'Wealth is never decreased by charity; rather, Allah increases the one who forgives and gives in honor.',
    source: 'Sahih Muslim 2588',
    reflection: 'Every gift released with an open hand returns as deeper roots and barakah.',
    categoryHint: 'Charity',
  },
  {
    id: 'dw-family-1',
    quote: 'Whoever wishes to have their provision expanded and their life blessed, let them maintain the ties of kinship.',
    source: 'Sahih al-Bukhari 5986',
    reflection: 'A warm call, a patient ear, or a quiet visit turns a home into a sanctuary.',
    categoryHint: 'Family',
  },
  {
    id: 'dw-community-1',
    quote: 'The best of people are those who are most beneficial to people.',
    source: 'Al-Mu’jam al-Awsat · Authentic',
    reflection: 'A shade-giving tree does not eat its own fruit — it exists to shelter others.',
    categoryHint: 'Community',
  },
  {
    id: 'dw-worship-1',
    quote: 'Take one step toward Allah, and He comes to you with greater mercy than you can imagine.',
    source: 'Hadith Qudsi · Sahih al-Bukhari',
    reflection: 'Every unhurried moment of remembrance adds an enduring ring to your trunk.',
    categoryHint: 'Worship',
  },
];

export function pickDewdropWisdom(category: DeedCategory, isSecret?: boolean): DewdropWisdom {
  if (isSecret) {
    const secretPool = DEWDROP_WISDOMS.filter((w) => w.secretOnly);
    return secretPool[Math.floor(Math.random() * secretPool.length)];
  }
  const matching = DEWDROP_WISDOMS.filter(
    (w) => !w.secretOnly && (w.categoryHint === category || !w.categoryHint)
  );
  const pool = matching.length > 0 ? matching : DEWDROP_WISDOMS.filter((w) => !w.secretOnly);
  return pool[Math.floor(Math.random() * pool.length)];
}

export const DEED_CATALOG: DeedTemplate[] = [
  // Roots — Charity & Sadaqah
  {
    id: 'deed-sadaqah-micro',
    pillar: 'roots',
    category: 'Charity',
    impact: 'medium',
    title: 'Gave quiet Sadaqah today',
    subtitle: 'Even a single coin given sincerely cools the heart and waters the soil.',
    effort: 'gentle',
    growthPoints: 15,
    tag: 'Sadaqah',
    defaultSecret: true,
  },
  {
    id: 'deed-feed-someone',
    pillar: 'roots',
    category: 'Charity',
    impact: 'medium',
    title: 'Shared food or coffee with someone',
    subtitle: 'Feeding others is among the most beloved of deeds.',
    effort: 'steady',
    growthPoints: 15,
    tag: 'Hospitality',
    defaultSecret: true,
  },
  {
    id: 'deed-remove-harm',
    pillar: 'roots',
    category: 'Community',
    impact: 'small',
    title: 'Removed harm or helped a neighbor',
    subtitle: 'Clearing a path, carrying a bag, or easing someone’s burden.',
    effort: 'gentle',
    growthPoints: 5,
    tag: 'Service',
  },

  // Trunk — Worship & Consistency
  {
    id: 'deed-fajr-presence',
    pillar: 'trunk',
    category: 'Worship',
    impact: 'medium',
    title: 'Prayed with unhurried presence',
    subtitle: 'Stepped away from noise to stand calmly before Allah.',
    effort: 'steady',
    growthPoints: 15,
    tag: 'Salah',
  },
  {
    id: 'deed-morning-adhkar',
    pillar: 'trunk',
    category: 'Worship',
    impact: 'small',
    title: 'Morning or evening remembrance',
    subtitle: 'Anchored the day in gratitude, Istighfar, and peace.',
    effort: 'gentle',
    growthPoints: 5,
    tag: 'Adhkar',
  },
  {
    id: 'deed-fast-restraint',
    pillar: 'trunk',
    category: 'Worship',
    impact: 'big',
    title: 'Practiced restraint & mindful discipline',
    subtitle: 'Guarded tongue, focus, or fasted with sincerity.',
    effort: 'deep',
    growthPoints: 30,
    tag: 'Istiqamah',
  },

  // Leaves — Quran & Knowledge
  {
    id: 'deed-quran-page',
    pillar: 'leaves',
    category: 'Worship',
    impact: 'medium',
    title: 'Read & pondered a passage of Quran',
    subtitle: 'Even a few verses read with reflection illuminate the day.',
    effort: 'steady',
    growthPoints: 15,
    tag: 'Tadabbur',
  },
  {
    id: 'deed-learn-share',
    pillar: 'leaves',
    category: 'Community',
    impact: 'medium',
    title: 'Learned or taught something beneficial',
    subtitle: 'Knowledge that helps another becomes an evergreen leaf.',
    effort: 'steady',
    growthPoints: 15,
    tag: 'Ilm',
  },

  // Blossoms — Kindness & Community
  {
    id: 'deed-call-family',
    pillar: 'blossoms',
    category: 'Family',
    impact: 'medium',
    title: 'Checked in warmly on parents or family',
    subtitle: 'Nurturing kinship (Silat ar-Rahim) lengthens barakah.',
    effort: 'gentle',
    growthPoints: 15,
    tag: 'Kinship',
  },
  {
    id: 'deed-secret-dua',
    pillar: 'blossoms',
    category: 'Kindness',
    impact: 'small',
    title: 'Made a secret Dua for someone by name',
    subtitle: 'An unseen gift — and the angels reply: "And for you the same."',
    effort: 'gentle',
    growthPoints: 5,
    tag: 'Unseen Gift',
    defaultSecret: true,
  },
  {
    id: 'deed-forgive-soften',
    pillar: 'blossoms',
    category: 'Kindness',
    impact: 'big',
    title: 'Chose gentleness or forgave a slight',
    subtitle: 'Repelling harshness with warmth blooms rare golden fruit.',
    effort: 'deep',
    growthPoints: 30,
    tag: 'Akhlaq',
  },
];

export const AYAH_REFLECTIONS: AyahReflection[] = [
  {
    id: 'ayah-ibrahim-24',
    surahRef: 'Surah Ibrahim · 14:24–25',
    arabic: 'أَلَمْ تَرَ كَيْفَ ضَرَبَ اللَّهُ مَثَلًا كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ أَصْلُهَا ثَابِتٌ وَفَرْعُهَا فِي السَّمَاءِ',
    translation:
      'Have you not considered how Allah presents an example: a good word is like a good tree, whose root is firmly fixed and whose branches reach into the sky — yielding its fruit in every season.',
    theme: 'The Living Metaphor of DeedTree',
    prompt: 'What is one sincere word or quiet habit you want firmly rooted in your life this week?',
    actionTitle: 'Spoke a sincere, uplifting word to someone',
    actionPillar: 'blossoms',
    actionSubtitle: 'Inspired by Surah Ibrahim 14:24',
  },
  {
    id: 'ayah-baqarah-261',
    surahRef: 'Surah Al-Baqarah · 2:261',
    arabic: 'مَثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ',
    translation:
      'The likeness of those who spend their wealth in the way of Allah is that of a grain of corn that sprouts seven ears, and in every ear are a hundred grains.',
    theme: 'Multiplying Generosity',
    prompt: 'Where could a small, joyful act of giving today ripple far beyond what you can see?',
    actionTitle: 'Multiplied a small seed through Sadaqah',
    actionPillar: 'roots',
    actionSubtitle: 'Inspired by Surah Al-Baqarah 2:261',
  },
  {
    id: 'ayah-rad-28',
    surahRef: 'Surah Ar-Ra’d · 13:28',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: 'Unquestionably, in the remembrance of Allah do hearts find rest.',
    theme: 'Stillness & Presence',
    prompt: 'What hurry or anxiety can you gently set down for sixty seconds of quiet remembrance?',
    actionTitle: 'Paused for unhurried remembrance of Allah',
    actionPillar: 'trunk',
    actionSubtitle: 'Inspired by Surah Ar-Ra’d 13:28',
  },
  {
    id: 'ayah-insan-8',
    surahRef: 'Surah Al-Insan · 76:8–9',
    arabic: 'وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا',
    translation:
      'And they give food, in spite of love for it, to the needy, the orphan, and the captive — saying, “We feed you only for the countenance of Allah.”',
    theme: 'Sincere Care (Ikhlas)',
    prompt: 'Who around you — or across the world — could feel remembered and nourished today?',
    actionTitle: 'Nourished someone without expecting return',
    actionPillar: 'roots',
    actionSubtitle: 'Inspired by Surah Al-Insan 76:8',
  },
  {
    id: 'ayah-fussilat-34',
    surahRef: 'Surah Fussilat · 41:34',
    arabic: 'ادْفَعْ بِالَّتِي هِيَ أَحْسَنُ فَإِذَا الَّذِي بَيْنَكَ وَبَيْنَهُ عَدَاوَةٌ كَأَنَّهُ وَلِيٌّ حَمِيمٌ',
    translation:
      'Repel evil with that which is better; and thereupon the one between whom and you is enmity will become as though a devoted friend.',
    theme: 'Transforming Kindness',
    prompt: 'Is there a tense conversation or minor frustration you can meet with unexpected warmth?',
    actionTitle: 'Answered friction with grace and softness',
    actionPillar: 'blossoms',
    actionSubtitle: 'Inspired by Surah Fussilat 41:34',
  },
];

export const INITIAL_STARTER_DEEDS: DeedEntry[] = [
  {
    id: 'seed-1',
    pillar: 'roots',
    category: 'Charity',
    impact: 'medium',
    isSecret: true,
    title: 'Gave quiet Sadaqah for clean water',
    note: 'Kept between Allah and my heart — planted as a deep root.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    growthPoints: 15,
  },
  {
    id: 'seed-2',
    pillar: 'trunk',
    category: 'Worship',
    impact: 'medium',
    isSecret: false,
    title: 'Prayed Fajr with unhurried presence',
    note: 'Quiet dawn before checking any screen.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    growthPoints: 15,
  },
  {
    id: 'seed-3',
    pillar: 'leaves',
    category: 'Community',
    impact: 'small',
    isSecret: false,
    title: 'Reflected on Surah Ibrahim 14:24',
    note: 'A good word is like a good tree.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 27).toISOString(),
    growthPoints: 5,
    ayahRef: 'Surah Ibrahim · 14:24–25',
  },
  {
    id: 'seed-4',
    pillar: 'blossoms',
    category: 'Family',
    impact: 'medium',
    isSecret: false,
    title: 'Sent a warm voice note to family',
    note: 'Just to check in and ask how their morning was.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
    growthPoints: 15,
  },
];

export const DAILY_MICRO_DEEDS: DailyMicroDeed[] = [
  {
    id: 'micro-secret-dua',
    window: 'any',
    title: 'Made a secret Dua for someone who doesn’t know',
    prompt: 'Make a 10-second secret Dua for someone who doesn’t know',
    category: 'Kindness',
    pillar: 'blossoms',
    isSecret: true,
    growthPoints: 5,
  },
  {
    id: 'micro-parent-note',
    window: 'morning',
    title: 'Sent a loving message to a parent or elder',
    prompt: 'Text a parent or elder to ask how their heart is today',
    category: 'Family',
    pillar: 'blossoms',
    isSecret: false,
    growthPoints: 10,
  },
  {
    id: 'micro-istighfar',
    window: 'midday',
    title: 'Whispered 10× Astaghfirullah in stillness',
    prompt: 'Pause and whisper 10× Astaghfirullah before your next task',
    category: 'Worship',
    pillar: 'trunk',
    isSecret: false,
    growthPoints: 5,
  },
  {
    id: 'micro-quiet-sadaqah',
    window: 'evening',
    title: 'Set aside quiet Sadaqah for someone in need',
    prompt: 'Set aside even $1 in secret Sadaqah before Maghrib',
    category: 'Charity',
    pillar: 'roots',
    isSecret: true,
    growthPoints: 15,
  },
  {
    id: 'micro-forgive',
    window: 'evening',
    title: 'Released a grudge before sleeping',
    prompt: 'Forgive one small hurt in your heart for Allah’s sake',
    category: 'Kindness',
    pillar: 'leaves',
    isSecret: true,
    growthPoints: 10,
  },
];

export const INITIAL_CIRCLE: CircleInfo = {
  name: 'Barakah Orchard Circle',
  inviteCode: 'TREE-786',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
};

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-wakeup',
    label: 'Waking Up Gratitude',
    time: '05:30',
    prompt: 'Alhamdulillahil-ladhi ahyana ba’da ma amatana — thank Allah for waking up and begin your morning.',
    enabled: true,
    rhythmHint: 'Upon waking · Shukr',
  },
  {
    id: 'rem-fajr',
    label: 'Fajr & Morning Adhkar',
    time: '06:00',
    prompt: 'Have you prayed Fajr and recited your Morning Adhkar? Plant your first drop of the day.',
    enabled: true,
    rhythmHint: 'Dawn stillness & protection',
  },
  {
    id: 'rem-midday',
    label: 'Dhuhr Midday Check-in',
    time: '12:45',
    prompt: 'A gentle midday pause — confirm Dhuhr, share a warm word, or tap quiet Dhikr.',
    enabled: true,
    rhythmHint: 'Dhuhr presence & kindness',
  },
  {
    id: 'rem-asr',
    label: 'Asr & Evening Adhkar',
    time: '16:05',
    prompt: 'Asr has entered — confirm your prayer and begin your Evening Adhkar before dusk.',
    enabled: true,
    rhythmHint: 'Afternoon · Evening shield',
  },
  {
    id: 'rem-maghrib',
    label: 'Maghrib & Night Gratitude',
    time: '18:35',
    prompt: 'As twilight arrives, confirm Maghrib & Isha and seal your day with gratitude.',
    enabled: true,
    rhythmHint: 'Sunset & night seal',
  },
];

export const INITIAL_COMPANIONS: GroveCompanion[] = [
  {
    id: 'comp-amina',
    name: 'Amina',
    relation: 'Sister',
    species: 'pomegranate',
    stage: 4,
    streakDays: 14,
    loggedToday: true,
    latestDeedSecret: true,
    latestDeedText: 'Secret charity',
    niyyah: 'Giving quietly every Friday & checking on elders',
    deedCount: 24,
    wateredByFriends: 11,
    location: 'London',
  },
  {
    id: 'comp-tariq',
    name: 'Tariq',
    relation: 'Masjid Circle',
    species: 'cedar',
    stage: 3,
    streakDays: 9,
    loggedToday: true,
    latestDeedSecret: false,
    latestDeedText: 'Read Surah Al-Kahf reflections after Fajr',
    niyyah: 'Steadfast Fajr and one page of Quran after Maghrib',
    deedCount: 18,
    wateredByFriends: 7,
    location: 'Toronto',
  },
  {
    id: 'comp-zainab',
    name: 'Zainab',
    relation: 'BuildGood Team',
    species: 'fig',
    stage: 5,
    streakDays: 21,
    loggedToday: true,
    latestDeedSecret: true,
    latestDeedText: 'Secret charity',
    niyyah: 'Building tools that make charity feel joyful and effortless',
    deedCount: 31,
    wateredByFriends: 19,
    location: 'Kuala Lumpur',
  },
  {
    id: 'comp-yusuf',
    name: 'Yusuf',
    relation: 'Neighbor',
    species: 'olive',
    stage: 2,
    streakDays: 5,
    loggedToday: false,
    latestDeedSecret: false,
    latestDeedText: 'Brought warm soup to an elderly neighbor',
    niyyah: 'Starting gentle — one sincere kindness every single day',
    deedCount: 9,
    wateredByFriends: 5,
    location: 'Detroit',
  },
  {
    id: 'comp-ibrahim',
    name: 'Ibrahim',
    relation: 'Study Circle',
    species: 'pomegranate',
    stage: 4,
    streakDays: 11,
    loggedToday: true,
    latestDeedSecret: false,
    latestDeedText: 'Called parents to listen and make Dua together',
    niyyah: 'Pairing morning Quran reflection with weekly LaunchGood Sadaqah',
    deedCount: 22,
    wateredByFriends: 14,
    location: 'Istanbul',
  },
];

export const SKY_THEMES: Record<
  SkyMode,
  {
    label: string;
    arabic: string;
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    sunColor: string;
    isDark: boolean;
    horizonMist: string;
  }
> = {
  fajr: {
    label: 'Fajr Dawn',
    arabic: 'فجر',
    skyTop: '#D9DFDF',
    skyMid: '#EFE4D8',
    skyBottom: '#F7EDE2',
    sunColor: '#EAB68B',
    isDark: false,
    horizonMist: 'rgba(247, 237, 226, 0.72)',
  },
  sunlit: {
    label: 'Sunlit Day',
    arabic: 'ضحى',
    skyTop: '#E9E5D8',
    skyMid: '#F4EFE3',
    skyBottom: '#FAF6EC',
    sunColor: '#E5BE67',
    isDark: false,
    horizonMist: 'rgba(250, 246, 236, 0.75)',
  },
  asr: {
    label: 'Asr Gold',
    arabic: 'عصر',
    skyTop: '#E5CFAF',
    skyMid: '#F2DEC2',
    skyBottom: '#F6E7D1',
    sunColor: '#D9864B',
    isDark: false,
    horizonMist: 'rgba(246, 231, 209, 0.65)',
  },
  isha: {
    label: 'Isha Night',
    arabic: 'عشاء',
    skyTop: '#13202B',
    skyMid: '#1C2F3E',
    skyBottom: '#263B47',
    sunColor: '#F3DC9B',
    isDark: true,
    horizonMist: 'rgba(28, 47, 62, 0.5)',
  },
};

export function getStageForPoints(points: number): {
  current: TreeStage;
  next: TreeStage | null;
  progress: number;
} {
  let current = TREE_STAGES[0];
  let next: TreeStage | null = TREE_STAGES[1];

  for (let i = 0; i < TREE_STAGES.length; i++) {
    if (points >= TREE_STAGES[i].minPoints) {
      current = TREE_STAGES[i];
      next = TREE_STAGES[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progress: 100 };
  }

  const span = next.minPoints - current.minPoints;
  const gained = points - current.minPoints;
  const progress = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return { current, next, progress };
}

const AYAT_AL_KURSI_ARABIC =
  'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ';
const AYAT_AL_KURSI_TRANSLIT =
  'Allahu la ilaha illa Huwal-Hayyul-Qayyum. La ta’khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa’u ‘indahu illa bi-idhnih. Ya’lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi shay’in min ‘ilmihi illa bima sha’a. Wasi’a kursiyyuhus-samawati wal-ard, wa la ya’uduhu hifdhuhuma, wa Huwal-‘Aliyyul-‘Adhim.';
const AYAT_AL_KURSI_EN =
  'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is presently before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.';

const SURAH_IKHLAS_ARABIC =
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ';
const SURAH_IKHLAS_TRANSLIT =
  'Bismillahir-Rahmanir-Rahim. Qul Huwallahu Ahad. Allahus-Samad. Lam yalid wa lam yulad. Wa lam yakun lahu kufuwan ahad.';
const SURAH_IKHLAS_EN =
  'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.';

const SURAH_FALAQ_ARABIC =
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ';
const SURAH_FALAQ_TRANSLIT =
  'Bismillahir-Rahmanir-Rahim. Qul a’udhu bi Rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-‘uqad. Wa min sharri hasidin idha hasad.';
const SURAH_FALAQ_EN =
  'Say: I seek refuge in the Lord of daybreak, from the evil of that which He created, and from the evil of darkness when it settles, and from the evil of the blowers in knots, and from the evil of an envier when he envies.';

const SURAH_NAS_ARABIC =
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ';
const SURAH_NAS_TRANSLIT =
  'Bismillahir-Rahmanir-Rahim. Qul a’udhu bi Rabbin-nas. Malikin-nas. Ilahin-nas. Min sharril-waswasil-khannas. Alladhi yuwaswisu fi sudurin-nas. Minal-jinnati wan-nas.';
const SURAH_NAS_EN =
  'Say: I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer — who whispers into the breasts of mankind — from among the jinn and mankind.';

const SAYYIDUL_ISTIGHFAR_ARABIC =
  'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ';
const SAYYIDUL_ISTIGHFAR_TRANSLIT =
  'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana ‘abduka, wa ana ‘ala ‘ahdika wa wa’dika mastata’tu. A’udhu bika min sharri ma sana’tu, abu’u laka bi ni’matika ‘alayya, wa abu’u bi dhanbi, faghfir li fa-innahu la yaghfirudh-dhunuba illa Anta.';
const SAYYIDUL_ISTIGHFAR_EN =
  'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I take refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.';

const AFWA_AFIYAH_ARABIC =
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي';
const AFWA_AFIYAH_TRANSLIT =
  'Allahumma inni as’alukal-‘afwa wal-‘afiyata fid-dunya wal-akhirah. Allahumma inni as’alukal-‘afwa wal-‘afiyata fi dini wa dunyaya wa ahli wa mali. Allahummastur ‘awrati wa amin raw’ati. Allahummah-fadhni min bayni yadayya wa min khalfi, wa ‘an yamini wa ‘an shimali, wa min fawqi, wa a’udhu bi ‘adhamatika an ughtala min tahti.';
const AFWA_AFIYAH_EN =
  'O Allah, I ask You for pardon and well-being in this life and the next. O Allah, I ask You for pardon and well-being in my religion, my worldly affairs, my family, and my wealth. O Allah, conceal my faults and calm my fears. O Allah, guard me from in front of me, behind me, on my right, on my left, and from above me, and I seek refuge in Your greatness from being struck from beneath me.';

const ALIMAL_GHAYB_ARABIC =
  'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَىٰ نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَىٰ مُسْلِمٍ';
const ALIMAL_GHAYB_TRANSLIT =
  'Allahumma ‘Alimal-ghaybi wash-shahadati, Fatiras-samawati wal-ard, Rabba kulli shay’in wa malikah, ashhadu an la ilaha illa Anta. A’udhu bika min sharri nafsi, wa min sharrish-shaytani wa shirkih, wa an aqtarifa ‘ala nafsi su’an aw ajurrahu ila muslim.';
const ALIMAL_GHAYB_EN =
  'O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Sovereign of all things, I bear witness that none has the right to be worshipped except You. I seek refuge in You from the evil of my own soul, from the evil and shirk of Shaytan, and from committing wrong against myself or bringing it upon another Muslim.';

const AFINI_BADANI_ARABIC =
  'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ ۝ اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ';
const AFINI_BADANI_TRANSLIT =
  'Allahumma ‘afini fi badani, Allahumma ‘afini fi sam’i, Allahumma ‘afini fi basari, la ilaha illa Anta. Allahumma inni a’udhu bika minal-kufri wal-faqr, wa a’udhu bika min ‘adhabil-qabr, la ilaha illa Anta.';
const AFINI_BADANI_EN =
  'O Allah, grant my body health, O Allah, grant my hearing health, O Allah, grant my sight health; none has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the torment of the grave; none has the right to be worshipped except You.';

const HASBIYALLAH_ARABIC =
  'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ';
const HASBIYALLAH_TRANSLIT =
  'HasbiyAllahu la ilaha illa Huwa, ‘alayhi tawakkaltu, wa Huwa Rabbul-‘Arshil-‘Adhim.';
const HASBIYALLAH_EN =
  'Allah is sufficient for me; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.';

const TAWHID_10_ARABIC =
  'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ';
const TAWHID_10_TRANSLIT =
  'La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in Qadir.';
const TAWHID_10_EN =
  'None has the right to be worshipped except Allah alone without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.';

const SALAWAT_ARABIC =
  'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ';
const SALAWAT_TRANSLIT =
  'Allahumma salli wa sallim ‘ala Nabiyyina Muhammad.';
const SALAWAT_EN =
  'O Allah, send Your prayers and peace upon our Prophet Muhammad ﷺ.';

export const ADHKAR_COLLECTION: AdhkarItem[] = [
  // ======================================================
  // 1. COMPLETE MORNING ADHKAR (أذكار الصباح — Full 22 Remembrances)
  // ======================================================
  {
    id: 'm-waking-up',
    period: 'morning',
    title: '1. Gratitude Upon Waking Up',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration:
      'Alhamdulillahil-ladhi ahyana ba’da ma amatana wa ilayhin-nushur.',
    translation:
      'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    targetCount: 1,
    virtue: 'Sahih al-Bukhari 6312 · The Prophet’s ﷺ very first words upon waking',
  },
  {
    id: 'm-ayat-kursi',
    period: 'morning',
    title: '2. Ayat al-Kursi (Complete)',
    arabic: AYAT_AL_KURSI_ARABIC,
    transliteration: AYAT_AL_KURSI_TRANSLIT,
    translation: AYAT_AL_KURSI_EN,
    targetCount: 1,
    virtue: 'Surah Al-Baqarah 2:255 · Protected by Allah from morning until evening (Al-Hakim)',
  },
  {
    id: 'm-ikhlas',
    period: 'morning',
    title: '3. Surah Al-Ikhlas (Complete)',
    arabic: SURAH_IKHLAS_ARABIC,
    transliteration: SURAH_IKHLAS_TRANSLIT,
    translation: SURAH_IKHLAS_EN,
    targetCount: 3,
    virtue: 'Surah 112 · Recited 3× each morning with Al-Falaq & An-Nas (Abu Dawud 5082)',
  },
  {
    id: 'm-falaq',
    period: 'morning',
    title: '4. Surah Al-Falaq (Complete)',
    arabic: SURAH_FALAQ_ARABIC,
    transliteration: SURAH_FALAQ_TRANSLIT,
    translation: SURAH_FALAQ_EN,
    targetCount: 3,
    virtue: 'Surah 113 · “Recite them three times in the morning and evening; they will suffice you against everything.”',
  },
  {
    id: 'm-nas',
    period: 'morning',
    title: '5. Surah An-Nas (Complete)',
    arabic: SURAH_NAS_ARABIC,
    transliteration: SURAH_NAS_TRANSLIT,
    translation: SURAH_NAS_EN,
    targetCount: 3,
    virtue: 'Surah 114 · Complete refuge in the Lord of mankind (Tirmidhi 3575)',
  },
  {
    id: 'm-asbahna',
    period: 'morning',
    title: '6. Asbahna wa Asbahal-Mulku lillah (Complete)',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    transliteration:
      'Asbahna wa asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in Qadir. Rabbi as’aluka khayra ma fi hadhal-yawmi wa khayra ma ba’dahu, wa a’udhu bika min sharri ma fi hadhal-yawmi wa sharri ma ba’dah. Rabbi a’udhu bika minal-kasali wa su’il-kibar, Rabbi a’udhu bika min ‘adhabin fin-nari wa ‘adhabin fil-qabr.',
    translation:
      'We have reached the morning and unto Allah belongs all sovereignty, and all praise is for Allah. None has the right to be worshipped except Allah alone without partner; to Him belongs all sovereignty and praise and He is over all things omnipotent. My Lord, I ask You for the good of this day and the good of what follows it, and I take refuge in You from the evil of this day and of what follows it. My Lord, I take refuge in You from laziness and senility, and from torment in the Fire and torment in the grave.',
    targetCount: 1,
    virtue: 'Sahih Muslim 2723 · Complete morning covenant of Tawhid & protection',
  },
  {
    id: 'm-bika-asbahna',
    period: 'morning',
    title: '7. Allahumma Bika Asbahna',
    arabic:
      'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration:
      'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.',
    translation:
      'O Allah, by Your leave we have reached the morning and by Your leave we reach the evening; by Your leave we live and die, and unto You is our resurrection.',
    targetCount: 1,
    virtue: 'Jami’ at-Tirmidhi 3391 · Anchors the heart in total reliance on Allah',
  },
  {
    id: 'm-sayyidul-istighfar',
    period: 'morning',
    title: '8. Sayyidul Istighfar (Complete)',
    arabic: SAYYIDUL_ISTIGHFAR_ARABIC,
    transliteration: SAYYIDUL_ISTIGHFAR_TRANSLIT,
    translation: SAYYIDUL_ISTIGHFAR_EN,
    targetCount: 1,
    virtue: 'Sahih al-Bukhari 6306 · Whoever recites it with certainty in the morning enters Paradise if they pass away that day',
  },
  {
    id: 'm-ushhiduka',
    period: 'morning',
    title: '9. Calling the Angels to Witness',
    arabic:
      'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
    transliteration:
      'Allahumma inni asbahtu ushhiduka wa ushhidu hamalata ‘arshika, wa mala’ikataka wa jami’a khalqika, annaka AntAllahu la ilaha illa Anta wahdaka la sharika laka, wa anna Muhammadan ‘abduka wa rasuluk.',
    translation:
      'O Allah, verily I have reached the morning and call on You, the bearers of Your Throne, Your angels, and all of Your creation to witness that You are Allah — none has the right to be worshipped except You alone without partner — and that Muhammad ﷺ is Your servant and Messenger.',
    targetCount: 4,
    virtue: 'Abu Dawud 5069 · Recited 4×; Allah frees the reciter from the Fire',
  },
  {
    id: 'm-nimatin',
    period: 'morning',
    title: '10. Fulfilling the Gratitude of the Day',
    arabic:
      'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
    transliteration:
      'Allahumma ma asbaha bi min ni’matin aw bi ahadin min khalqika fa minka wahdaka la sharika laka, falakal-hamdu wa lakash-shukr.',
    translation:
      'O Allah, whatever blessing has been received by me or by any of Your creation this morning is from You alone without partner; so for You is all praise and unto You is all thanks.',
    targetCount: 1,
    virtue: 'Abu Dawud 5073 · Whoever says this in the morning has fulfilled his gratitude for the entire day',
  },
  {
    id: 'm-afini-badani',
    period: 'morning',
    title: '11. Health of Body, Hearing & Sight',
    arabic: AFINI_BADANI_ARABIC,
    transliteration: AFINI_BADANI_TRANSLIT,
    translation: AFINI_BADANI_EN,
    targetCount: 3,
    virtue: 'Abu Dawud 5090 · Recited 3× morning and evening for holistic well-being',
  },
  {
    id: 'm-hasbiyallah',
    period: 'morning',
    title: '12. HasbiyAllahu la ilaha illa Huwa',
    arabic: HASBIYALLAH_ARABIC,
    transliteration: HASBIYALLAH_TRANSLIT,
    translation: HASBIYALLAH_EN,
    targetCount: 7,
    virtue: 'Abu Dawud 5081 · Recited 7×; Allah suffices you in all concerns of this life and the next',
  },
  {
    id: 'm-afwa-afiyah',
    period: 'morning',
    title: '13. Asking for Pardon & Complete Well-Being',
    arabic: AFWA_AFIYAH_ARABIC,
    transliteration: AFWA_AFIYAH_TRANSLIT,
    translation: AFWA_AFIYAH_EN,
    targetCount: 1,
    virtue: 'Abu Dawud 5074 & Ibn Majah · The Prophet ﷺ never left this supplication morning or evening',
  },
  {
    id: 'm-alimal-ghayb',
    period: 'morning',
    title: '14. Refuge from the Soul & Shaytan',
    arabic: ALIMAL_GHAYB_ARABIC,
    transliteration: ALIMAL_GHAYB_TRANSLIT,
    translation: ALIMAL_GHAYB_EN,
    targetCount: 1,
    virtue: 'Jami’ at-Tirmidhi 3392 · Taught by the Prophet ﷺ to Abu Bakr as-Siddiq (ra)',
  },
  {
    id: 'm-bismillah',
    period: 'morning',
    title: '15. Bismillahil-ladhi la Yadurru',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillahil-ladhi la yadurru ma’as-mihi shay’un fil-ardi wa la fis-sama’i wa Huwas-Sami’ul-‘Alim.',
    translation:
      'In the name of Allah, with whose Name nothing in the earth or the heaven can cause harm, and He is the All-Hearing, All-Knowing.',
    targetCount: 3,
    virtue: 'Abu Dawud 5088 & Tirmidhi 3388 · Nothing will harm you until evening',
  },
  {
    id: 'm-raditu',
    period: 'morning',
    title: '16. Raditu Billahi Rabban',
    arabic:
      'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration:
      'Raditu billahi Rabban, wa bil-Islami dinan, wa bi Muhammadin sallAllahu ‘alayhi wa sallama Nabiyyan.',
    translation:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
    targetCount: 3,
    virtue: 'Abu Dawud 5072 · Allah promises to please whoever recites it 3× morning and evening',
  },
  {
    id: 'm-ya-hayyu',
    period: 'morning',
    title: '17. Ya Hayyu Ya Qayyum bi Rahmatika Astaghith',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration:
      'Ya Hayyu ya Qayyum, bi rahmatika astaghith, aslih li sha’ni kullahu wa la takilni ila nafsi tarfata ‘ayn.',
    translation:
      'O Ever-Living, O Sustainer, in Your mercy I seek relief! Rectify all of my affairs for me and do not leave me to myself for even the blink of an eye.',
    targetCount: 1,
    virtue: 'Al-Hakim & An-Nasa’i · Taught by the Prophet ﷺ to his daughter Fatimah (ra)',
  },
  {
    id: 'm-fitratil-islam',
    period: 'morning',
    title: '18. Upon the Natural Way of Islam',
    arabic:
      'أَصْبَحْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
    transliteration:
      'Asbahna ‘ala fitratil-Islam, wa ‘ala kalimatil-ikhlas, wa ‘ala dini Nabiyyina Muhammadin ﷺ, wa ‘ala millati abina Ibrahima hanifan musliman wa ma kana minal-mushrikin.',
    translation:
      'We have reached the morning upon the natural religion of Islam, upon the word of pure devotion, upon the religion of our Prophet Muhammad ﷺ, and upon the creed of our father Ibrahim — upright and submitting — and he was not of the polytheists.',
    targetCount: 1,
    virtue: 'Musnad Ahmad 15367 · Morning-exclusive renewal of Fitrah & Ikhlas',
  },
  {
    id: 'm-ilman-nafian',
    period: 'morning',
    title: '19. Beneficial Knowledge, Pure Provision & Accepted Deeds',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      'Allahumma inni as’aluka ‘ilman nafi’an, wa rizqan tayyiban, wa ‘amalan mutaqabbala.',
    translation:
      'O Allah, indeed I ask You for beneficial knowledge, good and pure provision, and deeds that are accepted.',
    targetCount: 1,
    virtue: 'Sunan Ibn Majah 925 · Recited by the Prophet ﷺ every morning after Fajr Salam',
  },
  {
    id: 'm-subhanallah-3',
    period: 'morning',
    title: '20. SubhanAllahi wa Bihamdihi ‘Adada Khalqihi',
    arabic:
      'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
    transliteration:
      'SubhanAllahi wa bihamdihi, ‘adada khalqihi, wa rida nafsihi, wa zinata ‘arshihi, wa midada kalimatih.',
    translation:
      'Glory is to Allah and praise is to Him, by the multitude of His creation, by His pleasure, by the weight of His Throne, and by the ink of His words.',
    targetCount: 3,
    virtue: 'Sahih Muslim 2726 · Outweighs hours of morning remembrance',
  },
  {
    id: 'm-tawhid-10',
    period: 'morning',
    title: '21. Sovereignty & Praise (10× or 100×)',
    arabic: TAWHID_10_ARABIC,
    transliteration: TAWHID_10_TRANSLIT,
    translation: TAWHID_10_EN,
    targetCount: 10,
    virtue: 'Sahih al-Bukhari 3293 · 10× (or 100×) brings immense reward & protection all day',
  },
  {
    id: 'm-salawat-10',
    period: 'morning',
    title: '22. Salawat Upon the Prophet ﷺ',
    arabic: SALAWAT_ARABIC,
    transliteration: SALAWAT_TRANSLIT,
    translation: SALAWAT_EN,
    targetCount: 10,
    virtue: 'At-Tabarani · “Whoever sends blessings upon me 10× in the morning and 10× in the evening attains my intercession.”',
  },

  // ======================================================
  // 2. COMPLETE EVENING ADHKAR (أذكار المساء — Full 20 Remembrances)
  // ======================================================
  {
    id: 'e-ayat-kursi',
    period: 'evening',
    title: '1. Ayat al-Kursi (Complete)',
    arabic: AYAT_AL_KURSI_ARABIC,
    transliteration: AYAT_AL_KURSI_TRANSLIT,
    translation: AYAT_AL_KURSI_EN,
    targetCount: 1,
    virtue: 'Surah Al-Baqarah 2:255 · Protected by Allah throughout the night until Fajr',
  },
  {
    id: 'e-ikhlas',
    period: 'evening',
    title: '2. Surah Al-Ikhlas (Complete)',
    arabic: SURAH_IKHLAS_ARABIC,
    transliteration: SURAH_IKHLAS_TRANSLIT,
    translation: SURAH_IKHLAS_EN,
    targetCount: 3,
    virtue: 'Surah 112 · Recited 3× each evening (Abu Dawud 5082)',
  },
  {
    id: 'e-falaq',
    period: 'evening',
    title: '3. Surah Al-Falaq (Complete)',
    arabic: SURAH_FALAQ_ARABIC,
    transliteration: SURAH_FALAQ_TRANSLIT,
    translation: SURAH_FALAQ_EN,
    targetCount: 3,
    virtue: 'Surah 113 · Evening sanctuary against darkness and envy',
  },
  {
    id: 'e-nas',
    period: 'evening',
    title: '4. Surah An-Nas (Complete)',
    arabic: SURAH_NAS_ARABIC,
    transliteration: SURAH_NAS_TRANSLIT,
    translation: SURAH_NAS_EN,
    targetCount: 3,
    virtue: 'Surah 114 · Completes the 3 Quls of nightly protection',
  },
  {
    id: 'e-amsayna',
    period: 'evening',
    title: '5. Amsayna wa Amsal-Mulku lillah (Complete)',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    transliteration:
      'Amsayna wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in Qadir. Rabbi as’aluka khayra ma fi hadhihil-laylati wa khayra ma ba’daha, wa a’udhu bika min sharri ma fi hadhihil-laylati wa sharri ma ba’daha. Rabbi a’udhu bika minal-kasali wa su’il-kibar, Rabbi a’udhu bika min ‘adhabin fin-nari wa ‘adhabin fil-qabr.',
    translation:
      'We have reached the evening and unto Allah belongs all sovereignty, and all praise is for Allah. None has the right to be worshipped except Allah alone without partner; to Him belongs all sovereignty and praise and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I take refuge in You from the evil of this night and of what follows it. My Lord, I take refuge in You from laziness and senility, and from torment in the Fire and torment in the grave.',
    targetCount: 1,
    virtue: 'Sahih Muslim 2723 · Surrenders the night into Allah’s care',
  },
  {
    id: 'e-bika-amsayna',
    period: 'evening',
    title: '6. Allahumma Bika Amsayna',
    arabic:
      'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    transliteration:
      'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.',
    translation:
      'O Allah, by Your leave we have reached the evening and by Your leave we reach the morning; by Your leave we live and die, and unto You is our final return.',
    targetCount: 1,
    virtue: 'Jami’ at-Tirmidhi 3391 · Evening remembrance of return to Allah',
  },
  {
    id: 'e-sayyidul-istighfar',
    period: 'evening',
    title: '7. Sayyidul Istighfar (Complete)',
    arabic: SAYYIDUL_ISTIGHFAR_ARABIC,
    transliteration: SAYYIDUL_ISTIGHFAR_TRANSLIT,
    translation: SAYYIDUL_ISTIGHFAR_EN,
    targetCount: 1,
    virtue: 'Sahih al-Bukhari 6306 · Whoever recites it with certainty in the evening enters Paradise if they pass away that night',
  },
  {
    id: 'e-ushhiduka',
    period: 'evening',
    title: '8. Calling the Angels to Witness',
    arabic:
      'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
    transliteration:
      'Allahumma inni amsaytu ushhiduka wa ushhidu hamalata ‘arshika, wa mala’ikataka wa jami’a khalqika, annaka AntAllahu la ilaha illa Anta wahdaka la sharika laka, wa anna Muhammadan ‘abduka wa rasuluk.',
    translation:
      'O Allah, verily I have reached the evening and call on You, the bearers of Your Throne, Your angels, and all of Your creation to witness that You are Allah — none has the right to be worshipped except You alone without partner — and that Muhammad ﷺ is Your servant and Messenger.',
    targetCount: 4,
    virtue: 'Abu Dawud 5069 · Recited 4×; Allah frees the reciter from the Fire',
  },
  {
    id: 'e-nimatin',
    period: 'evening',
    title: '9. Fulfilling the Gratitude of the Night',
    arabic:
      'اللَّهُمَّ مَا أَمْسَىٰ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
    transliteration:
      'Allahumma ma amsa bi min ni’matin aw bi ahadin min khalqika fa minka wahdaka la sharika laka, falakal-hamdu wa lakash-shukr.',
    translation:
      'O Allah, whatever blessing has been received by me or by any of Your creation this evening is from You alone without partner; so for You is all praise and unto You is all thanks.',
    targetCount: 1,
    virtue: 'Abu Dawud 5073 · Whoever says this in the evening has fulfilled his gratitude for the entire night',
  },
  {
    id: 'e-afini-badani',
    period: 'evening',
    title: '10. Health of Body, Hearing & Sight',
    arabic: AFINI_BADANI_ARABIC,
    transliteration: AFINI_BADANI_TRANSLIT,
    translation: AFINI_BADANI_EN,
    targetCount: 3,
    virtue: 'Abu Dawud 5090 · Recited 3× for serene evening well-being',
  },
  {
    id: 'e-hasbiyallah',
    period: 'evening',
    title: '11. HasbiyAllahu la ilaha illa Huwa',
    arabic: HASBIYALLAH_ARABIC,
    transliteration: HASBIYALLAH_TRANSLIT,
    translation: HASBIYALLAH_EN,
    targetCount: 7,
    virtue: 'Surah At-Tawbah 9:129 & Abu Dawud 5081 · Recited 7×; Allah suffices you in all concerns',
  },
  {
    id: 'e-afwa-afiyah',
    period: 'evening',
    title: '12. Asking for Pardon & Complete Well-Being',
    arabic: AFWA_AFIYAH_ARABIC,
    transliteration: AFWA_AFIYAH_TRANSLIT,
    translation: AFWA_AFIYAH_EN,
    targetCount: 1,
    virtue: 'Abu Dawud 5074 · Comprehensive protection for faith, family, and wealth',
  },
  {
    id: 'e-alimal-ghayb',
    period: 'evening',
    title: '13. Refuge from the Soul & Shaytan',
    arabic: ALIMAL_GHAYB_ARABIC,
    transliteration: ALIMAL_GHAYB_TRANSLIT,
    translation: ALIMAL_GHAYB_EN,
    targetCount: 1,
    virtue: 'Jami’ at-Tirmidhi 3392 · Guards the heart through the quiet of night',
  },
  {
    id: 'e-bismillah',
    period: 'evening',
    title: '14. Bismillahil-ladhi la Yadurru',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillahil-ladhi la yadurru ma’as-mihi shay’un fil-ardi wa la fis-sama’i wa Huwas-Sami’ul-‘Alim.',
    translation:
      'In the name of Allah, with whose Name nothing in the earth or the heaven can cause harm, and He is the All-Hearing, All-Knowing.',
    targetCount: 3,
    virtue: 'Abu Dawud 5088 · Peace and safety until dawn',
  },
  {
    id: 'e-raditu',
    period: 'evening',
    title: '15. Raditu Billahi Rabban',
    arabic:
      'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration:
      'Raditu billahi Rabban, wa bil-Islami dinan, wa bi Muhammadin sallAllahu ‘alayhi wa sallama Nabiyyan.',
    translation:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
    targetCount: 3,
    virtue: 'Abu Dawud 5072 · Promise of Allah’s pleasure on the Day of Resurrection',
  },
  {
    id: 'e-ya-hayyu',
    period: 'evening',
    title: '16. Ya Hayyu Ya Qayyum bi Rahmatika Astaghith',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration:
      'Ya Hayyu ya Qayyum, bi rahmatika astaghith, aslih li sha’ni kullahu wa la takilni ila nafsi tarfata ‘ayn.',
    translation:
      'O Ever-Living, O Sustainer, in Your mercy I seek relief! Rectify all of my affairs for me and do not leave me to myself for even the blink of an eye.',
    targetCount: 1,
    virtue: 'Al-Hakim · Surrenders every worry of the day into Allah’s mercy',
  },
  {
    id: 'e-fitratil-islam',
    period: 'evening',
    title: '17. Upon the Natural Way of Islam',
    arabic:
      'أَمْسَيْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
    transliteration:
      'Amsayna ‘ala fitratil-Islam, wa ‘ala kalimatil-ikhlas, wa ‘ala dini Nabiyyina Muhammadin ﷺ, wa ‘ala millati abina Ibrahima hanifan musliman wa ma kana minal-mushrikin.',
    translation:
      'We have reached the evening upon the natural religion of Islam, upon the word of pure devotion, upon the religion of our Prophet Muhammad ﷺ, and upon the creed of our father Ibrahim — upright and submitting.',
    targetCount: 1,
    virtue: 'Musnad Ahmad 15367 · Seals the evening upon pure Fitrah',
  },
  {
    id: 'e-kalimatillah',
    period: 'evening',
    title: '18. A’udhu bi Kalimatillahit-Tammat',
    arabic:
      'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration:
      'A’udhu bi kalimatillahit-tammati min sharri ma khalaq.',
    translation:
      'I seek refuge in the perfect words of Allah from the evil of that which He has created.',
    targetCount: 3,
    virtue: 'Sahih Muslim 2709 · Evening sanctuary against every harm of the night',
  },
  {
    id: 'e-tawhid-10',
    period: 'evening',
    title: '19. Sovereignty & Praise (10×)',
    arabic: TAWHID_10_ARABIC,
    transliteration: TAWHID_10_TRANSLIT,
    translation: TAWHID_10_EN,
    targetCount: 10,
    virtue: 'Sahih al-Bukhari 3293 · Multiplied evening reward & protection',
  },
  {
    id: 'e-salawat-10',
    period: 'evening',
    title: '20. Salawat Upon the Prophet ﷺ',
    arabic: SALAWAT_ARABIC,
    transliteration: SALAWAT_TRANSLIT,
    translation: SALAWAT_EN,
    targetCount: 10,
    virtue: 'At-Tabarani · Evening blessings upon the Prophet ﷺ',
  },

  // ======================================================
  // 3. COMPLETE AFTER-SOLAT ADHKAR (أذكار بعد الصلاة)
  // ======================================================
  {
    id: 's-istighfar',
    period: 'after_solat',
    title: '1. Istighfar & Peace After Salam',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) ۝ اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Astaghfirullah (3×). Allahumma Antas-Salamu wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram.',
    translation:
      'I seek Allah’s forgiveness (3×). O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.',
    targetCount: 1,
    virtue: 'Sahih Muslim 591 · The very first words of the Prophet ﷺ after finishing every Solat',
  },
  {
    id: 's-tawhid-mani',
    period: 'after_solat',
    title: '2. Declaration of Sovereignty After Solat',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    transliteration:
      'La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in Qadir. Allahumma la mani’a lima a’tayta, wa la mu’tiya lima mana’ta, wa la yanfa’u dhal-jaddi minkal-jadd.',
    translation:
      'None has the right to be worshipped except Allah alone without partner; to Him belongs all sovereignty and praise and He is over all things omnipotent. O Allah, none can withhold what You give, and none can give what You withhold, and the wealth of the wealthy cannot benefit them against You.',
    targetCount: 1,
    virtue: 'Sahih al-Bukhari 844 & Muslim 593',
  },
  {
    id: 's-ainni',
    period: 'after_solat',
    title: '3. Aid Me in Remembering & Thanking You',
    arabic:
      'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    transliteration:
      'Allahumma a’inni ‘ala dhikrika, wa shukrika, wa husni ‘ibadatik.',
    translation:
      'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
    targetCount: 1,
    virtue: 'Abu Dawud 1522 · The Prophet ﷺ held Mu’adh’s hand and advised him never to miss this after every Solat',
  },
  {
    id: 's-ayat-kursi',
    period: 'after_solat',
    title: '4. Ayat al-Kursi After Every Solat (Complete)',
    arabic: AYAT_AL_KURSI_ARABIC,
    transliteration: AYAT_AL_KURSI_TRANSLIT,
    translation: AYAT_AL_KURSI_EN,
    targetCount: 1,
    virtue: 'An-Nasa’i · “Nothing stands between him and entering Paradise except death.”',
  },
  {
    id: 's-tasbih-33',
    period: 'after_solat',
    title: '5. Tasbih, Tahmid & Takbir (33× Each)',
    arabic:
      'سُبْحَانَ اللَّهِ (٣٣) ۝ الْحَمْدُ لِلَّهِ (٣٣) ۝ اللَّهُ أَكْبَرُ (٣٣)',
    transliteration:
      'SubhanAllah (33×) · Alhamdulillah (33×) · Allahu Akbar (33×)',
    translation:
      'Glory be to Allah (33×), Praise be to Allah (33×), Allah is the Greatest (33×) — tap once after each set of 33.',
    targetCount: 3,
    virtue: 'Sahih Muslim 597 · Forgives shortcomings even if like the foam of the sea',
  },
  {
    id: 's-seal-100',
    period: 'after_solat',
    title: '6. Completing the Hundred with Tawhid',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in Qadir.',
    translation:
      'None has the right to be worshipped except Allah alone without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    targetCount: 1,
    virtue: 'Sahih Muslim 597 · Seals the 99 Tasbih to complete 100 remembrances',
  },
];
