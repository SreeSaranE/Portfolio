import nounApiLogo from '../../assets/logos/noun-api.webp';
import feedmeLogo from '../../assets/logos/feedme.webp';
import moneymeLogo from '../../assets/logos/moneyme.webp';
import articalizeLogo from '../../assets/logos/articalize.webp';
import tubemeLogo from '../../assets/logos/tubeme.webp';

export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  description: string;
  tags: Array<string>;
  githubUrl: string;
  logo: string;
}

export const PROJECTS: Array<Project> = [
  {
    slug: 'noun-api',
    number: '01',
    title: 'Noun API',
    category: 'Full-Stack / AI API Gateway',
    description:
      'Self-hosted AI gateway to manage API keys, handle limits, and track usage.',
    tags: ['FastAPI', 'PostgreSQL', 'React'],
    githubUrl: 'https://github.com/SreeSaranE/Noun-API',
    logo: nounApiLogo,
  },
  {
    slug: 'feedme',
    number: '02',
    title: 'FeedMe',
    category: 'Mobile / AI News Digest',
    description:
      'AI news reader to collect RSS feeds, summarize updates, and read offline.',
    tags: ['FastAPI', 'React Native (Expo)', 'Supabase'],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
    logo: feedmeLogo,
  },
  {
    slug: 'moneyme',
    number: '03',
    title: 'MoneyMe',
    category: 'Mobile / Offline Expense Tracker',
    description:
      'Offline expense app to log GPay receipts, sort spending, and track accounts.',
    tags: ['React Native', 'Expo', 'SQLite'],
    githubUrl: 'https://github.com/SreeSaranE/MoneyMe',
    logo: moneymeLogo,
  },
  {
    slug: 'articalize',
    number: '04',
    title: 'Articalize',
    category: 'Mobile / AI Reader',
    description:
      'Offline reading app to save articles, remove clutter, and get AI summaries.',
    tags: ['React Native', 'Expo', 'Mozilla Readability'],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
    logo: articalizeLogo,
  },
  {
    slug: 'tubeme',
    number: '05',
    title: 'TubeMe',
    category: 'Full-Stack / Media Archiving',
    description:
      'Self-hosted YouTube app to browse channels, download videos, and watch privately.',
    tags: ['Python', 'Full-Stack Web', 'Self-Hosted'],
    githubUrl: 'https://github.com/SreeSaranE/TubeMe',
    logo: tubemeLogo,
  },
];
