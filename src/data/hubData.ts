export type ViewId = 'home' | 'channels' | 'share' | 'safety';

export type ShareCategoryFilter = 'all' | 'quizzes' | 'hackathons' | 'perks';

export const DISCORD_INVITE_URL = 'https://discord.gg/3NdzH5eqp5';
export const CREATOR_URL = 'https://na1t1k.vercel.app';
export const CREATOR_NAME = 'Naitik Agarwal';

export interface NavItem {
  id: ViewId;
  label: string;
  path: string;
  title: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    title: 'Student X Hub — Indian Student Community & Opportunity Hub',
    description:
      'Free Indian student community & school students opportunity finder on Discord. Daily Unstop quizzes, hackathons, olympiads, free certificates & swag for Class 8–12 and college.',
  },
  {
    id: 'channels',
    label: 'Channels',
    path: '/channels',
    title: 'Channels Inside — Student X Hub Discord Structure',
    description:
      'Preview all 4 categories, 10 channels, and 6 self-assignable roles inside Student X Hub before joining on Discord.',
  },
  {
    id: 'share',
    label: 'What We Share',
    path: '/what-we-share',
    title: 'What We Share — Student X Hub Opportunity Categories',
    description:
      'Explore the daily categories shared on Student X Hub: free Unstop quizzes, hackathons, swag drops, learning tracks, and AI/dev student programs.',
  },
  {
    id: 'safety',
    label: 'Safety',
    path: '/safety',
    title: 'Trust, Safety & FAQ — Student X Hub',
    description:
      'How Student X Hub stays free, safe, AutoMod-protected, and transparent with #ad and #collab labeling for students across India.',
  },
];

export interface RoleOption {
  id: string;
  label: string;
  emoji: string;
  group: 'Stage' | 'Interest';
  description: string;
  iconKey: 'backpack' | 'book' | 'cap' | 'brain' | 'code' | 'bot';
  accentToken: string;
  toneClass: string;
}

export const SERVER_ROLES: RoleOption[] = [
  {
    id: 'class-8-10',
    label: 'Class 8–10',
    emoji: '🎒',
    group: 'Stage',
    description: 'School foundations, beginner-friendly quizzes, and free certificates (13+ per Discord ToS).',
    iconKey: 'backpack',
    accentToken: '#06B6D4',
    toneClass: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
  },
  {
    id: 'class-11-12',
    label: 'Class 11–12',
    emoji: '📚',
    group: 'Stage',
    description: 'Olympiad prep, national student challenges, and early hackathon builds.',
    iconKey: 'book',
    accentToken: '#3B82F6',
    toneClass: 'bg-blue-500/12 text-blue-700 dark:text-blue-300',
  },
  {
    id: 'college',
    label: 'College Students',
    emoji: '🎓',
    group: 'Stage',
    description: 'Campus competitions, hackathon teams, developer credits, and portfolios.',
    iconKey: 'cap',
    accentToken: '#8B5CF6',
    toneClass: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
  },
  {
    id: 'quizzes',
    label: 'Quizzes',
    emoji: '🧠',
    group: 'Interest',
    description: 'Alerts for free daily Unstop quizzes, competitions, and certificate drops.',
    iconKey: 'brain',
    accentToken: '#10B981',
    toneClass: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'hackathons',
    label: 'Hackathons',
    emoji: '💻',
    group: 'Interest',
    description: 'Open student hackathons, workshops, and team-up opportunities.',
    iconKey: 'code',
    accentToken: '#EC4899',
    toneClass: 'bg-pink-500/12 text-pink-700 dark:text-pink-300',
  },
  {
    id: 'ai-dev',
    label: 'AI & Dev',
    emoji: '🤖',
    group: 'Interest',
    description: 'AI tooling tracks, prompt craft discussions, and project feedback.',
    iconKey: 'bot',
    accentToken: '#F97316',
    toneClass: 'bg-orange-500/12 text-orange-700 dark:text-orange-300',
  },
];

export interface SampleMessage {
  id: string;
  author: string;
  roleTag: string;
  timestamp: string;
  headline?: string;
  body: string;
  disclosure?: '#ad' | '#collab';
  links?: string[];
  reactions?: { label: string; count: number }[];
}

export interface DiscordChannel {
  id: string;
  name: string;
  categoryId: string;
  type: 'read-only' | 'chat' | 'forum' | 'roles';
  topic: string;
  shortNote: string;
  featuredOnHome?: boolean;
  homeSpan?: 'wide' | 'normal';
  messages: SampleMessage[];
}

export interface DiscordCategory {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
}

export const DISCORD_CATEGORIES: DiscordCategory[] = [
  { id: 'start-here', emoji: '📌', title: 'Start Here', subtitle: 'Read-only onboarding' },
  { id: 'opportunities', emoji: '🚀', title: 'Opportunities', subtitle: 'Daily curated drops' },
  { id: 'community', emoji: '💬', title: 'Community', subtitle: 'Help, chat & wins' },
  { id: 'builders-corner', emoji: '🛠️', title: 'Builders Corner', subtitle: 'Ship & showcase' },
];

export const DISCORD_CHANNELS: DiscordChannel[] = [
  {
    id: 'announcements',
    name: 'announcements',
    categoryId: 'start-here',
    type: 'read-only',
    topic: 'Important server updates, new channel launches, and community policy notes.',
    shortNote: 'Quiet, low-noise updates only when something genuinely matters.',
    messages: [
      {
        id: 'ann-1',
        author: 'Student X Curator',
        roleTag: 'Maintainer',
        timestamp: 'Pinned notice',
        headline: 'Welcome to Student X Hub',
        body: 'This server stays read-only where drops live so important opportunities never get buried in chat. Pick your roles in #get-roles to customize what pings you receive.',
        reactions: [{ label: 'Noted', count: 42 }],
      },
      {
        id: 'ann-2',
        author: 'Student X Curator',
        roleTag: 'Maintainer',
        timestamp: 'Policy update',
        headline: 'Zero-spam disclosure standard',
        body: 'Every external link goes straight to the official platform. Partner or referral posts are always clearly labeled #ad or #collab at the top of the message.',
      },
    ],
  },
  {
    id: 'welcome-and-rules',
    name: 'welcome-and-rules',
    categoryId: 'start-here',
    type: 'read-only',
    topic: 'Community guidelines, PG/SFW standards, and student safety protections.',
    shortNote: 'Built with Community Mode, AutoMod, and strict anti-DM guidelines.',
    messages: [
      {
        id: 'rule-1',
        author: 'AutoMod & Guidelines',
        roleTag: 'Safety',
        timestamp: 'Core rules',
        headline: 'Respect, PG/SFW conduct, and privacy first',
        body: '1. Be respectful to school and college members alike. 2. Keep all channels PG/SFW. 3. Never share personal phone numbers, home addresses, or passwords. 4. No unsolicited promotional DMs.',
      },
      {
        id: 'rule-2',
        author: 'AutoMod & Guidelines',
        roleTag: 'Safety',
        timestamp: 'Age requirement',
        headline: 'Discord Terms of Service (13+)',
        body: 'Student X Hub welcomes Class 8–12 students (ages 13+) and college students across India. Suspicious links and flagged spam are filtered automatically.',
      },
    ],
  },
  {
    id: 'get-roles',
    name: 'get-roles',
    categoryId: 'start-here',
    type: 'roles',
    topic: 'Self-assignable onboarding roles powered by Carl-bot reaction buttons.',
    shortNote: 'Choose your class/stage and the exact topics you want to follow.',
    messages: [
      {
        id: 'roles-1',
        author: 'Carl-bot',
        roleTag: 'Bot',
        timestamp: 'Onboarding menu',
        headline: 'Pick your stage and opportunity tracks',
        body: 'Select any role below to preview how Student X Hub tailors channel alerts so you only get pinged for opportunities relevant to you.',
      },
    ],
  },
  {
    id: 'unstop-and-quizzes',
    name: 'unstop-and-quizzes',
    categoryId: 'opportunities',
    type: 'read-only',
    topic: 'Daily free quizzes, competitions, and certificate challenges from official platforms.',
    shortNote: 'Daily free quizzes, competitions & certificates with clear eligibility.',
    featuredOnHome: true,
    homeSpan: 'wide',
    messages: [
      {
        id: 'quiz-1',
        author: 'Opportunity Desk',
        roleTag: 'Curated',
        timestamp: 'Sample daily drop',
        headline: 'Daily quiz drop — check eligibility & register on Unstop',
        body: 'Free online format · Open to school and college students · Official Unstop registration link included. Check time window and certificate details inside Discord before registering.',
        links: ['Official platform link attached inside Discord'],
        reactions: [
          { label: 'Registered', count: 18 },
          { label: 'Bookmarked', count: 29 },
        ],
      },
      {
        id: 'quiz-2',
        author: 'Opportunity Desk',
        roleTag: 'Curated',
        timestamp: 'Weekly digest format',
        headline: 'Beginner-friendly quiz roundup',
        body: 'Every post lists who can participate, whether prior coding or AI experience is required, time commitment, and reward/certificate type — so you decide in 10 seconds.',
      },
    ],
  },
  {
    id: 'hackathons-and-events',
    name: 'hackathons-and-events',
    categoryId: 'opportunities',
    type: 'read-only',
    topic: 'Hackathons, workshops, student programs, and transparent partner opportunities.',
    shortNote: 'Open hackathons, workshops & student programs (partner links tagged #ad or #collab).',
    featuredOnHome: true,
    homeSpan: 'normal',
    messages: [
      {
        id: 'hack-1',
        author: 'Opportunity Desk',
        roleTag: 'Curated',
        timestamp: 'Sample listing',
        headline: 'Student hackathon & workshop alert',
        body: 'Online / hybrid format · Team or solo participation details · Beginner track notes and official registration portal attached directly.',
        reactions: [{ label: 'Team up', count: 14 }],
      },
      {
        id: 'hack-2',
        author: 'Opportunity Desk',
        roleTag: 'Partner post',
        timestamp: 'Transparency sample',
        headline: 'Campus ambassador & student program notice',
        body: 'Whenever a post includes a referral or partner link, it is tagged clearly up front so you always know what is editorial vs. partnered.',
        disclosure: '#collab',
      },
    ],
  },
  {
    id: 'freebies-and-swag',
    name: 'freebies-and-swag',
    categoryId: 'opportunities',
    type: 'read-only',
    topic: 'Free learning tracks, developer perks, digital badges, and verified swag drops.',
    shortNote: 'Free learning tracks, student perks & verified swag drops.',
    featuredOnHome: true,
    homeSpan: 'normal',
    messages: [
      {
        id: 'perk-1',
        author: 'Opportunity Desk',
        roleTag: 'Curated',
        timestamp: 'Sample perk drop',
        headline: 'Free student learning track & digital badge',
        body: 'Zero-cost curriculum · Self-paced completion · Direct official claim page. No spammy survey redirects or hidden paywalls.',
        reactions: [{ label: 'Helpful', count: 31 }],
      },
      {
        id: 'perk-2',
        author: 'Opportunity Desk',
        roleTag: 'Curated',
        timestamp: 'Verification note',
        headline: 'No fake giveaway links',
        body: 'Swag and perk drops are posted only when backed by verifiable student programs, cloud/dev education tiers, or recognized event organizers.',
      },
    ],
  },
  {
    id: 'general-chat',
    name: 'general-chat',
    categoryId: 'community',
    type: 'chat',
    topic: 'Calm hangout for introductions, finding quiz buddies, and student conversations.',
    shortNote: 'Friendly introductions and everyday student hangout.',
    messages: [
      {
        id: 'gen-1',
        author: 'New Member',
        roleTag: 'Class 11–12',
        timestamp: 'Sample thread',
        body: 'Hey everyone! Joined for the free Unstop quizzes and to learn how to participate in my first online hackathon.',
      },
      {
        id: 'gen-2',
        author: 'Peer Builder',
        roleTag: 'College',
        timestamp: 'Sample reply',
        body: 'Welcome in! Grab the Quizzes and Hackathons roles in #get-roles, and drop questions anytime inside #help-and-doubts.',
      },
    ],
  },
  {
    id: 'help-and-doubts',
    name: 'help-and-doubts',
    categoryId: 'community',
    type: 'forum',
    topic: 'Forum-style Q&A threads for quizzes, AI tools, coding errors, and registration forms.',
    shortNote: 'Forum-style Q&A for quizzes, AI tools, coding & forms.',
    featuredOnHome: true,
    homeSpan: 'wide',
    messages: [
      {
        id: 'help-1',
        author: 'Forum Thread',
        roleTag: 'Q&A',
        timestamp: 'Evergreen topic',
        headline: 'Stuck on a hackathon submission form or AI tool?',
        body: 'Start a clean thread with your question, goal, and what you already tried. Peers respond directly inside the thread so answers stay searchable for everyone.',
      },
      {
        id: 'help-2',
        author: 'Forum Thread',
        roleTag: 'Guide',
        timestamp: 'Evergreen topic',
        headline: 'First-time quiz checklist',
        body: 'Double-check eligibility, team vs. individual rules, time zone (IST), and submission window before opening the quiz link.',
      },
    ],
  },
  {
    id: 'wins-and-certs',
    name: 'wins-and-certs',
    categoryId: 'community',
    type: 'chat',
    topic: 'Celebrate completed certificates, badges, shortlists, and community milestones.',
    shortNote: 'Flex badges, certificates & hard-earned student wins.',
    featuredOnHome: true,
    homeSpan: 'normal',
    messages: [
      {
        id: 'win-1',
        author: 'Community Member',
        roleTag: 'Quizzes',
        timestamp: 'Sample milestone',
        body: 'Just completed my first online challenge and received the participation certificate — motivated to aim higher next week.',
        reactions: [{ label: 'Congrats', count: 27 }],
      },
    ],
  },
  {
    id: 'showcase',
    name: 'showcase',
    categoryId: 'builders-corner',
    type: 'chat',
    topic: 'Share student websites, prototypes, AI experiments, and portfolios for feedback.',
    shortNote: 'Share projects, prototypes & portfolios with fellow builders.',
    featuredOnHome: true,
    homeSpan: 'normal',
    messages: [
      {
        id: 'show-1',
        author: 'Student Builder',
        roleTag: 'AI & Dev',
        timestamp: 'Sample showcase',
        headline: 'Weekend project prototype shared for peer review',
        body: 'Dropped a clean live demo link + one-line summary of what problem it solves. Constructive feedback on UI, accessibility, and speed always welcome.',
      },
    ],
  },
];

export interface ShareCategoryCard {
  id: string;
  category: Exclude<ShareCategoryFilter, 'all'>;
  emoji: string;
  accentBar: string;
  channelTone: string;
  channelRef: string;
  title: string;
  summary: string;
  highlights: string[];
  audience: string;
  cadence: string;
  disclosureNote?: string;
}

export const SHARE_CATEGORIES: ShareCategoryCard[] = [
  {
    id: 'daily-unstop-quizzes',
    category: 'quizzes',
    emoji: '🎯',
    accentBar: 'sxh-accent-bar-blue',
    channelTone: 'text-blue-600 dark:text-blue-400',
    channelRef: '#unstop-and-quizzes',
    title: 'Daily Unstop quizzes & certificates',
    summary:
      'Handpicked free quizzes, aptitude challenges, and AI competitions where students can sharpen skills and earn verifiable certificates.',
    highlights: [
      'Direct links straight to official quiz portals',
      'Clear eligibility for Class 8–12 and college students',
      'Format, duration, and certificate info up front',
    ],
    audience: 'School & College',
    cadence: 'Updated daily',
  },
  {
    id: 'beginner-competitions',
    category: 'quizzes',
    emoji: '🧠',
    accentBar: 'sxh-accent-bar-cyan',
    channelTone: 'text-cyan-700 dark:text-cyan-400',
    channelRef: '#unstop-and-quizzes',
    title: 'Zero-prerequisite competitions',
    summary:
      'Open-entry challenges that do not demand years of coding—ideal for building confidence in your first national student competition.',
    highlights: [
      'No prior technical experience required notes',
      'Short single-sitting formats highlighted clearly',
      'Helpful Q&A threads linked to #help-and-doubts',
    ],
    audience: 'Class 8–12 & Beginners',
    cadence: 'Regular picks',
  },
  {
    id: 'curated-hackathons',
    category: 'hackathons',
    emoji: '⚡',
    accentBar: 'sxh-accent-bar-violet',
    channelTone: 'text-violet-600 dark:text-violet-400',
    channelRef: '#hackathons-and-events',
    title: 'Curated hackathons & team finds',
    summary:
      'Genuine online and hybrid hackathons filtered for real learning value, clear judging rules, and student-friendly problem tracks.',
    highlights: [
      'Solo and team size rules summarized cleanly',
      'Easy way to connect with teammates in chat',
      'Beginner-welcoming workshops flagged separately',
    ],
    audience: 'Builders & College',
    cadence: 'Weekly & active drops',
  },
  {
    id: 'student-programs',
    category: 'hackathons',
    emoji: '🌟',
    accentBar: 'sxh-accent-bar-pink',
    channelTone: 'text-pink-600 dark:text-pink-400',
    channelRef: '#hackathons-and-events',
    title: 'Workshops & ambassador programs',
    summary:
      'Student communities, campus programs, and technical workshops worth applying to—with honest labeling whenever referrals apply.',
    highlights: [
      'Official application links with zero spam hops',
      'Skill tracks spanning AI, web, and product craft',
      'Partner or referral posts explicitly tagged',
    ],
    audience: '13+ India-wide',
    cadence: 'As applications open',
    disclosureNote: '⚠️ Partner/referral links always tagged #ad or #collab.',
  },
  {
    id: 'swag-and-perks',
    category: 'perks',
    emoji: '🎁',
    accentBar: 'sxh-accent-bar-orange',
    channelTone: 'text-orange-600 dark:text-orange-400',
    channelRef: '#freebies-and-swag',
    title: 'Free swag drops & student perks',
    summary:
      'Verified student education benefits, free developer packs, and legitimate swag opportunities curated without sketchy redirects.',
    highlights: [
      'Checked for free entry before posting',
      'Zero hidden paid tiers or survey traps',
      'Community notes on how to claim smoothly',
    ],
    audience: 'All verified students',
    cadence: 'When verified live',
  },
  {
    id: 'learning-tracks',
    category: 'perks',
    emoji: '📈',
    accentBar: 'sxh-accent-bar-emerald',
    channelTone: 'text-emerald-600 dark:text-emerald-400',
    channelRef: '#freebies-and-swag',
    title: 'Free learning tracks & badges',
    summary:
      'Self-paced courses, AI literacy tracks, and hands-on tutorials that help school and college students build real portfolios.',
    highlights: [
      'Structured study links instead of random PDFs',
      'Share finished badges inside #wins-and-certs',
      'Feedback loop inside #showcase for prototypes',
    ],
    audience: 'Self-learners',
    cadence: 'Evergreen & new tracks',
  },
];

export interface RhythmPillar {
  index: string;
  label: string;
  detail: string;
}

export const DAILY_RHYTHM_PILLARS: RhythmPillar[] = [
  {
    index: '01',
    label: 'Filtered for signal',
    detail: 'Only worthwhile free quizzes, hackathons, perks, and learning tracks make the feed.',
  },
  {
    index: '02',
    label: 'Read-only opportunity lanes',
    detail: 'Dedicated announcement channels keep active drops clean and easy to scan in seconds.',
  },
  {
    index: '03',
    label: 'Official links & clear tags',
    detail: 'Every post points straight to the official platform. Referrals always carry #ad or #collab.',
  },
];

export interface SafetyPillar {
  title: string;
  summary: string;
  detail: string;
}

export const SAFETY_PILLARS: SafetyPillar[] = [
  {
    title: 'Community Mode & AutoMod',
    summary: 'Built-in Discord moderation filters active around the clock.',
    detail: 'Automatically catches spam bursts, suspicious external links, and flagged words before they reach student feeds.',
  },
  {
    title: 'PG/SFW & Anti-DM Rules',
    summary: 'Designed to stay welcoming for school and college members alike.',
    detail: 'Strict rules prohibit unsolicited direct messages, sharing phone numbers or private info, and off-topic clutter.',
  },
  {
    title: 'Honest Link Verification',
    summary: 'Every opportunity links to the real host platform.',
    detail: 'No shortened scam redirects or surprise fees. Any partner or referral drop is disclosed openly with #ad or #collab.',
  },
  {
    title: 'MLH-Style Onboarding',
    summary: 'Choose what you see from minute one.',
    detail: 'Carl-bot self-assignable roles keep notifications relevant to your stage (Class 8–10, 11–12, College) and interests.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/* Kept verbatim in sync with FAQPage JSON-LD in index.html */
export const SAFETY_FAQS: FaqItem[] = [
  {
    id: 'free',
    question: 'Is Student X Hub completely free?',
    answer: 'Yes, 100% free to join and use. No paid tiers or hidden fees.',
  },
  {
    id: 'who-can-join',
    question: 'Who can join?',
    answer:
      'Students from Class 8–12 (ages 13+ per Discord Terms of Service) and college students across India.',
  },
  {
    id: 'school-opportunity-finder',
    question:
      'Is it good for school students looking for free opportunities in India?',
    answer:
      'Yes. Student X Hub works as a daily school students opportunity finder across India—highlighting beginner-friendly Unstop quizzes, olympiads, zero-prerequisite competitions, and free certificates tailored for Class 8–10 and Class 11–12 students.',
  },
  {
    id: 'safety',
    question: 'Is it safe for younger students?',
    answer:
      'Yes. The server uses Discord Community Mode, built-in AutoMod (blocking spam, suspicious links, and flagged words), and strict PG/SFW rules against unsolicited DMs or sharing private personal info.',
  },
  {
    id: 'transparency',
    question: 'Are the opportunities genuine and transparent?',
    answer:
      'Yes. Every opportunity links directly to the official platform (such as Unstop). Any referral or partner drops (like CampusCrew) are transparently disclosed with #ad or #collab.',
  },
  {
    id: 'founder',
    question: 'Who runs Student X Hub?',
    answer:
      'Student X Hub is founded and maintained by Naitik Agarwal (na1t1k.vercel.app), an independent Indian student developer building a calm, zero-spam alternative to noisy group chats.',
  },
];
