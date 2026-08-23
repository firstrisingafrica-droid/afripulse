export interface Source {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  iconName: string;
  color: string;
  isPrimary?: boolean;
  domain?: string;
}

// ═══════════════════════════════════════════════════════════════
// PRIMARY SOURCES — All sources with site: search operators
// Organised by region and type
// ═══════════════════════════════════════════════════════════════

export const primarySources: Source[] = [
  // ── Dedicated African Business & Tech Platforms ──
  {
    id: 'techcabal',
    name: 'TechCabal',
    description: 'Essential for tracking African tech ecosystems, startup strategies, and innovation.',
    url: 'https://techcabal.com/',
    category: 'dedicated',
    iconName: 'Globe',
    color: 'amber',
    isPrimary: true,
    domain: 'techcabal.com',
  },
  {
    id: 'disrupt-africa',
    name: 'Disrupt Africa',
    description: 'Focuses heavily on startup ecosystems, funding breakthroughs, and tech entrepreneur profiles.',
    url: 'https://disruptafrica.com/',
    category: 'dedicated',
    iconName: 'Rocket',
    color: 'amber',
    isPrimary: true,
    domain: 'disruptafrica.com',
  },
  {
    id: 'marklives',
    name: 'MarkLives',
    description: 'A primary resource for advertising, marketing, corporate rebrands, and agency movements.',
    url: 'https://www.marklives.com/',
    category: 'dedicated',
    iconName: 'PenTool',
    color: 'amber',
    isPrimary: true,
    domain: 'marklives.com',
  },
  {
    id: 'business-insider-africa',
    name: 'Business Insider Africa',
    description: 'Excellent for tracking macro-corporate shifts, leadership updates, and consumer brand trends.',
    url: 'https://africa.businessinsider.com/',
    category: 'dedicated',
    iconName: 'Briefcase',
    color: 'amber',
    isPrimary: true,
    domain: 'africa.businessinsider.com',
  },

  // ── Financial & Corporate Wires ──
  {
    id: 'bloomberg-africa',
    name: 'Bloomberg Africa',
    description: 'High-level corporate news, macroeconomics, and banking sector updates.',
    url: 'https://www.bloomberg.com/africa',
    category: 'financial',
    iconName: 'BarChart3',
    color: 'emerald',
    isPrimary: true,
    domain: 'bloomberg.com',
  },
  {
    id: 'cnbc-africa',
    name: 'CNBC Africa',
    description: 'Broadcast-ready insights on corporate earnings, industry outlooks, and executive moves.',
    url: 'https://www.cnbcafrica.com/',
    category: 'financial',
    iconName: 'TrendingUp',
    color: 'emerald',
    isPrimary: true,
    domain: 'cnbcafrica.com',
  },
  {
    id: 'africa-report',
    name: 'The Africa Report',
    description: 'Covers the business, corporate power, and political intersections across the continent.',
    url: 'https://www.theafricareport.com/',
    category: 'financial',
    iconName: 'FileText',
    color: 'emerald',
    isPrimary: true,
    domain: 'theafricareport.com',
  },

  // ── Pan-African Broadcasters (Cross-Continent Reach) ──
  {
    id: 'africanews',
    name: 'Africanews',
    description: 'Multilingual pan-African news channel — 24-hour independent coverage of African current events.',
    url: 'https://www.africanews.com/',
    category: 'broadcast-panafrican',
    iconName: 'Radio',
    color: 'rose',
    isPrimary: true,
    domain: 'africanews.com',
  },
  {
    id: 'arise-news',
    name: 'Arise News',
    description: "International TV news from London, New York, Lagos & Jo'burg — geopolitics, business, development.",
    url: 'https://www.arise.tv/',
    category: 'broadcast-panafrican',
    iconName: 'Radio',
    color: 'rose',
    isPrimary: true,
    domain: 'arise.tv',
  },

  // ── West Africa ──
  {
    id: 'channels-tv',
    name: 'Channels Television',
    description: "Nigeria's gold-standard for independent broadcast journalism — award-winning fact-checking and political analysis.",
    url: 'https://www.channelstv.com/',
    category: 'broadcast-west',
    iconName: 'Tv',
    color: 'orange',
    isPrimary: true,
    domain: 'channelstv.com',
  },
  {
    id: 'news-central',
    name: 'News Central TV',
    description: 'Data-driven Nigerian news channel — development, accountability, and truth.',
    url: 'https://www.newscentral.tv/',
    category: 'broadcast-west',
    iconName: 'Tv',
    color: 'orange',
    isPrimary: true,
    domain: 'newscentral.tv',
  },
  {
    id: 'tv3-ghana',
    name: 'TV3 / Media General',
    description: "Ghana's most reliable mainstream TV — robust investigative journalism and daily current affairs.",
    url: 'https://tv3.com/',
    category: 'broadcast-west',
    iconName: 'Tv',
    color: 'orange',
    isPrimary: true,
    domain: 'tv3.com',
  },

  // ── Southern Africa ──
  {
    id: 'enca',
    name: 'eNCA',
    description: "South Africa's first 24-hour independent TV news — aggressive investigative reporting and political accountability.",
    url: 'https://www.enca.com/',
    category: 'broadcast-southern',
    iconName: 'Tv',
    color: 'yellow',
    isPrimary: true,
    domain: 'enca.com',
  },
  {
    id: 'sabc-news',
    name: 'SABC News',
    description: 'South African Broadcasting Corporation — vast journalistic resources and extensive continental bureau network.',
    url: 'https://www.sabcnews.com/',
    category: 'broadcast-southern',
    iconName: 'Tv',
    color: 'yellow',
    isPrimary: true,
    domain: 'sabcnews.com',
  },

  // ── East Africa ──
  {
    id: 'citizen-tv',
    name: 'Citizen TV (Kenya)',
    description: "East Africa's most watched TV network — unmatched grassroots reporting and credible investigative desks.",
    url: 'https://citizen.digital/',
    category: 'broadcast-east',
    iconName: 'Tv',
    color: 'teal',
    isPrimary: true,
    domain: 'citizen.digital',
  },
  {
    id: 'ntv-uganda',
    name: 'NTV Uganda',
    description: 'Part of East Africa\'s largest independent media house — editorial independence and investigative rigour.',
    url: 'https://ntvuganda.co.ug/',
    category: 'broadcast-east',
    iconName: 'Tv',
    color: 'teal',
    isPrimary: true,
    domain: 'ntvuganda.co.ug',
  },

  // ── North Africa ──
  {
    id: 'al-qahera-news',
    name: 'Al-Qahera News',
    description: 'Prominent Egyptian news network — North African, Middle Eastern, and international geopolitics.',
    url: 'https://alqaheranews.com/',
    category: 'broadcast-north',
    iconName: 'Radio',
    color: 'stone',
    isPrimary: true,
    domain: 'alqaheranews.com',
  },

  // ── International Bureaus (Africa-Focused) ──
  {
    id: 'bbc-africa',
    name: 'BBC Africa',
    description: "BBC's African division — deep-dive investigations, local language integration, and trusted global credibility.",
    url: 'https://www.bbc.com/news/world/africa',
    category: 'international',
    iconName: 'Globe',
    color: 'red',
    isPrimary: true,
    domain: 'bbc.com',
  },
  {
    id: 'reuters-africa',
    name: 'Reuters Africa',
    description: 'Gold-standard global news wire — verified financial, political, and corporate data feeding the world.',
    url: 'https://www.reuters.com/world/africa/',
    category: 'international',
    iconName: 'Globe',
    color: 'red',
    isPrimary: true,
    domain: 'reuters.com',
  },
  {
    id: 'ap-africa',
    name: 'Associated Press Africa',
    description: 'Authoritative global wire service with extensive African bureau coverage and verified reporting.',
    url: 'https://apnews.com/hub/africa',
    category: 'international',
    iconName: 'Globe',
    color: 'red',
    isPrimary: true,
    domain: 'apnews.com',
  },
];

// ── Extended sources (secondary / supplementary — no site: operator) ──
export const secondarySources: Source[] = [
  {
    id: 'quartz-africa',
    name: 'Quartz Africa',
    description: 'Global business perspective on African markets, innovation, and economic trends.',
    url: 'https://qz.com/africa',
    category: 'dedicated',
    iconName: 'Newspaper',
    color: 'amber',
  },
  {
    id: 'loeries-awards',
    name: 'Loeries Awards',
    description: "Africa and Middle East's premier creative awards for brand communication and advertising.",
    url: 'https://www.loeries.com',
    category: 'marketing',
    iconName: 'Award',
    color: 'orange',
  },
  {
    id: 'campaign-mea',
    name: 'Campaign MEA',
    description: 'Leading marketing and advertising publication covering Middle East and Africa.',
    url: 'https://www.campaignme.com',
    category: 'marketing',
    iconName: 'Megaphone',
    color: 'orange',
  },
  {
    id: 'adweek-adage',
    name: 'Adweek / Ad Age',
    description: 'Global advertising and marketing intelligence with African market coverage.',
    url: 'https://www.adweek.com',
    category: 'marketing',
    iconName: 'Palette',
    color: 'orange',
  },
  {
    id: 'linkedin-africa',
    name: 'LinkedIn Africa',
    description: "Professional networking insights and thought leadership from Africa's business community.",
    url: 'https://www.linkedin.com',
    category: 'social',
    iconName: 'Linkedin',
    color: 'stone',
  },
  {
    id: 'twitter-trends',
    name: 'X / Twitter Trends',
    description: 'Real-time trending topics and viral conversations across African markets.',
    url: 'https://x.com',
    category: 'social',
    iconName: 'Hash',
    color: 'stone',
  },
  {
    id: 'google-alerts',
    name: 'Google Alerts',
    description: 'Automated monitoring of African business keywords and brand mentions.',
    url: 'https://www.google.com/alerts',
    category: 'social',
    iconName: 'Bell',
    color: 'stone',
  },
];

export const sources = [...primarySources, ...secondarySources];

export const sourceCategories = [
  { id: 'dedicated', name: 'Business & Tech Platforms', color: 'amber' },
  { id: 'financial', name: 'Financial & Corporate Wires', color: 'emerald' },
  { id: 'broadcast-panafrican', name: 'Pan-African Broadcasters', color: 'rose' },
  { id: 'broadcast-west', name: 'West Africa Broadcasters', color: 'orange' },
  { id: 'broadcast-southern', name: 'Southern Africa Broadcasters', color: 'yellow' },
  { id: 'broadcast-east', name: 'East Africa Broadcasters', color: 'teal' },
  { id: 'broadcast-north', name: 'North Africa Broadcasters', color: 'stone' },
  { id: 'international', name: 'International Bureaus', color: 'red' },
  { id: 'marketing', name: 'Marketing & Creative', color: 'orange' },
  { id: 'social', name: 'Social Listening', color: 'stone' },
] as const;

export const categoryColors: Record<string, string> = {
  dedicated: 'bg-amber-100 text-amber-800 border-amber-200',
  financial: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'broadcast-panafrican': 'bg-rose-100 text-rose-800 border-rose-200',
  'broadcast-west': 'bg-orange-100 text-orange-800 border-orange-200',
  'broadcast-southern': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'broadcast-east': 'bg-teal-100 text-teal-800 border-teal-200',
  'broadcast-north': 'bg-stone-100 text-stone-700 border-stone-200',
  international: 'bg-red-100 text-red-800 border-red-200',
  marketing: 'bg-orange-100 text-orange-800 border-orange-200',
  social: 'bg-stone-100 text-stone-700 border-stone-200',
};

export const searchCategories = [
  { value: 'all', label: 'All Sources' },
  { value: 'business-tech', label: 'Business & Tech' },
  { value: 'marketing-advertising', label: 'Marketing & Advertising' },
  { value: 'financial-corporate', label: 'Financial & Corporate' },
  { value: 'social-trends', label: 'Social & Trends' },
  { value: 'broadcast-news', label: 'Broadcast & TV News' },
  { value: 'pan-african', label: 'Pan-African Coverage' },
];

// Script-first output formats with time constraints
export const outputFormats = [
  { value: 'tv-script', label: '📺 TV Programme', duration: '20–25 min' },
  { value: 'podcast-script', label: '🎙️ Podcast', duration: '10–12 min' },
  { value: 'news-short', label: '📰 News Short', duration: '3–5 min' },
  { value: 'story-script', label: '📖 Feature / Documentary Script' },
  { value: 'campaign-deep-dive', label: '🎤 Campaign Ad — 1 Min Jiggle/Montage', duration: '60 sec' },
];

// TV programme sub-types
export const tvProgrammeTypes = [
  { value: 'interview', label: 'Interview / Talk Show', icon: 'Users', description: 'In-depth guest conversations with an anchor' },
  { value: 'documentary', label: 'Documentary', icon: 'Film', description: 'Narrative-driven investigative or profile piece' },
  { value: 'news-magazine', label: 'News Magazine', icon: 'Newspaper', description: 'Multi-segment show covering several stories' },
  { value: 'panel-discussion', label: 'Panel Discussion', icon: 'MessagesSquare', description: 'Multiple experts debating a topic' },
  { value: 'special-report', label: 'Special Report', icon: 'AlertTriangle', description: 'Breaking or deep-dive single-topic broadcast' },
] as const;

// Guest / speaker count options
export const guestCountOptions = [
  { value: '1', label: '1 Guest' },
  { value: '2', label: '2 Guests' },
  { value: '3', label: '3 Guests' },
  { value: '4', label: '4 Guests' },
];

export const speakerCountOptions = [
  { value: '1', label: 'Solo Host' },
  { value: '2', label: '2 Co-Hosts' },
  { value: '3', label: '3 Speakers' },
  { value: '4', label: '4 Speakers' },
];

export const toneOptions = [
  { value: 'professional', label: 'Professional' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'analytical', label: 'Analytical' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'comedy', label: 'Comedy / Comic' },
];

// Quick-trending topic suggestions
export const trendingTopics = [
  'African firms trending now',
  'African startup funding rounds',
  'Corporate rebrands in Africa',
  'African fintech regulation',
  'Marketing campaigns in Nigeria',
  'Tech layoffs in Africa',
  'Pan-African trade deals',
  'Africa mobile money growth',
  'African election campaigns 2025',
  'AfCFTA trade progress',
];
