// Deals sources whose words back a deal's verdict ("record low", "been cheaper"). Each was read in a browser on
// 27 November 2026; the quote on a deal is copied from the page named here.
export const sources = {
  'techradar-uk': {
    name: 'TechRadar',
    title: 'The best Black Friday deals in the UK in 2026 (live)',
    url: 'https://www.techradar.com/live/news/black-friday-deals-uk-2026-november-26',
    read: '27 Nov 2026',
  },
  'techradar-amazon': {
    name: 'TechRadar',
    title: 'Amazon Black Friday deals live: 101 top picks',
    url: 'https://www.techradar.com/live/news/amazon-uk-black-friday-deals-2026-november-26',
    read: '27 Nov 2026',
  },
  'techradar-headphones': {
    name: 'TechRadar',
    title: 'The best Black Friday headphone deals 2026',
    url: 'https://www.techradar.com/audio/wireless-headphones/the-best-black-friday-headphone-deals-2026-massive-savings-on-top-class-models-from-apple-bose-sony-and-more',
    read: '27 Nov 2026',
  },
  whathifi: {
    name: 'What Hi-Fi?',
    title: 'The best Black Friday 2026 UK deals',
    url: 'https://www.whathifi.com/news/black-friday-deals-sales',
    read: '27 Nov 2026',
  },
};

// What each kind of usual price means, shown beside it so a shopper knows what the discount is measured against.
export const usualBases = {
  'amazon-was': {
    label: 'Was price',
    note: "Amazon's \"Was price\": what customers paid over recent months, shown on the product page.",
    strength: 'history',
  },
  'store-was': {
    label: 'Was price',
    note: 'The previous selling price the store shows beside its Black Friday price.',
    strength: 'history',
  },
  rrp: {
    label: 'RRP',
    note: 'The recommended retail price shown on the Amazon product page: a list price, not proof of what it usually sells for.',
    strength: 'list',
  },
};
