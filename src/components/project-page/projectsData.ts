export interface Project {
  slug: string;
  number: string;
  symbol: string;
  title: string;
  category: string;
  description: string;
  tags: Array<string>;
  githubUrl: string;
}

export const PROJECTS: Array<Project> = [
  {
    slug: 'noun-api',
    number: '01',
    symbol: 'Na',
    title: 'Noun API',
    category: 'AI API Gateway',
    description:
      'Self-hosted AI gateway to manage API keys, handle limits, and track usage.',
    tags: ['FastAPI', 'Postgres', 'React'],
    githubUrl: 'https://github.com/SreeSaranE/Noun-API',
  },
  {
    slug: 'feedme',
    number: '02',
    symbol: 'Fe',
    title: 'FeedMe',
    category: 'AI News Digest',
    description:
      'AI news reader to collect RSS feeds, summarize updates, and read offline.',
    tags: ['FastAPI', 'React Native', 'Supabase'],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
  },
  {
    slug: 'moneyme',
    number: '03',
    symbol: 'Mn',
    title: 'MoneyMe',
    category: 'Expense Tracker',
    description:
      'Offline expense app to log GPay receipts, sort spending, and track accounts.',
    tags: ['React Native', 'Expo', 'SQLite'],
    githubUrl: 'https://github.com/SreeSaranE/MoneyMe',
  },
  {
    slug: 'articalize',
    number: '04',
    symbol: 'Ar',
    title: 'Articalize',
    category: 'AI Reader',
    description:
      'Offline reading app to save articles, remove clutter, and get AI summaries.',
    tags: ['React Native', 'Expo', 'Readability'],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
  },
  {
    slug: 'tubeme',
    number: '05',
    symbol: 'Te',
    title: 'TubeMe',
    category: 'Media Archiving',
    description:
      'Self-hosted YouTube app to browse channels, download videos, and watch privately.',
    tags: ['Python', 'Web', 'Self-Hosted'],
    githubUrl: 'https://github.com/SreeSaranE/TubeMe',
  },
];
