import type { LaunchGoodCampaign } from '../types/deed';

const APP_SLUG = 'deedtree';
const API_URL = `https://ummahapi.com/api/campaign?app=${APP_SLUG}&track=0`;

export const CURATED_LAUNCHGOOD_CAMPAIGNS: LaunchGoodCampaign[] = [
  {
    id: 'lg-daily-sadaqah',
    title: 'Automate Daily Sadaqah — Water Communities Every Sunrise',
    description:
      'Turn small, consistent daily giving into a living stream of mercy supporting clean water, food relief, and orphan care worldwide.',
    cta: 'Give on LaunchGood',
    category: 'Sadaqah Jariyah',
    imageLandscape: '',
    imageSquare: '',
    clickUrl: 'https://www.launchgood.com/daily',
    isLiveApi: false,
    zakatEligible: true,
  },
  {
    id: 'lg-water-wells',
    title: 'Olive Groves & Clean Water Wells for Rural Families',
    description:
      'Fund solar-powered community water wells and sustainable olive saplings that nourish generations long after today.',
    cta: 'Support Clean Water',
    category: 'Clean Water · Zakat',
    imageLandscape: '',
    imageSquare: '',
    clickUrl: 'https://www.launchgood.com/discover#!?category=Water',
    isLiveApi: false,
    zakatEligible: true,
  },
  {
    id: 'lg-hot-meals',
    title: 'Warm Community Kitchens & Emergency Food Parcels',
    description:
      'Provide dignified warm meals and staple baskets to displaced families and neighbors facing food insecurity.',
    cta: 'Feed a Family',
    category: 'Food Relief · Zakat',
    imageLandscape: '',
    imageSquare: '',
    clickUrl: 'https://www.launchgood.com/discover#!?category=Food',
    isLiveApi: false,
    zakatEligible: true,
  },
  {
    id: 'lg-orphan-learning',
    title: 'Scholarships & Safe Classrooms for Orphaned Children',
    description:
      'Equip children with school supplies, mentorship, and warm meals so knowledge takes root in their community.',
    cta: 'Nurture Education',
    category: 'Education · Orphan Care',
    imageLandscape: '',
    imageSquare: '',
    clickUrl: 'https://www.launchgood.com/discover#!?category=Education',
    isLiveApi: false,
    zakatEligible: false,
  },
];

interface RawUmmahCampaign {
  id?: string | number;
  title?: string;
  description?: string;
  cta?: string;
  images?: {
    landscape?: string;
    square?: string;
  };
  impression_url?: string;
  click_url?: string;
}

export async function fetchLaunchGoodCampaigns(): Promise<{
  campaigns: LaunchGoodCampaign[];
  source: 'live' | 'curated';
}> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    const response = await fetch(API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`UmmahAPI status ${response.status}`);
    }

    const json = await response.json();
    const rawList: RawUmmahCampaign[] =
      json?.data?.campaigns || json?.campaigns || (Array.isArray(json) ? json : []);

    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error('Empty UmmahAPI campaign list');
    }

    const mapped: LaunchGoodCampaign[] = rawList
      .filter((c) => c && c.title)
      .slice(0, 6)
      .map((c, idx) => ({
        id: String(c.id ?? `ummah-${idx}`),
        title: c.title || 'Support a Verified LaunchGood Cause',
        description:
          c.description ||
          'Give through LaunchGood to turn intention into measurable, transparent community impact.',
        cta: c.cta || 'Give on LaunchGood',
        category: 'Live via LaunchGood',
        imageLandscape: c.images?.landscape || '',
        imageSquare: c.images?.square || '',
        impressionUrl: c.impression_url,
        clickUrl: c.click_url || 'https://www.launchgood.com',
        isLiveApi: true,
        zakatEligible: true,
      }));

    // Blend live campaigns first, plus curated pillars if fewer than 3 returned
    const combined =
      mapped.length >= 3
        ? mapped
        : [...mapped, ...CURATED_LAUNCHGOOD_CAMPAIGNS.slice(0, 3 - mapped.length)];

    return { campaigns: combined, source: 'live' };
  } catch {
    return { campaigns: CURATED_LAUNCHGOOD_CAMPAIGNS, source: 'curated' };
  }
}

export function reportCampaignImpression(campaign: LaunchGoodCampaign) {
  if (!campaign.impressionUrl) return;
  try {
    fetch(campaign.impressionUrl, { mode: 'no-cors' }).catch(() => {});
  } catch {
    // Non-blocking analytics
  }
}
