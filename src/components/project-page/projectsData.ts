import noun1Img from '../../assets/new/noun-1.webp';
import noun2Img from '../../assets/new/noun-2.webp';
import noun3Img from '../../assets/new/noun-3.webp';
import feed1Img from '../../assets/new/feed-1.webp';
import feed2Img from '../../assets/new/feed-2.webp';
import feed3Img from '../../assets/new/feed-3.webp';
import arti1Img from '../../assets/new/arti-1.webp';
import arti2Img from '../../assets/new/arti-2.webp';
import arti3Img from '../../assets/new/arti-3.webp';
import tubemeImg from '../../assets/tubeme.webp';
import nounApiLogo from '../../assets/logos/noun-api.webp';
import feedmeLogo from '../../assets/logos/feedme.webp';
import articalizeLogo from '../../assets/logos/articalize.webp';
import tubemeLogo from '../../assets/logos/tubeme.webp';

export type ProjectMediaKind = 'mobile' | 'desktop';

export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  description: string;
  tags: Array<string>;
  highlights: Array<string>;
  githubUrl: string;
  mediaKind: ProjectMediaKind;
  logo: string;
  images: Array<string>;
}

export const PROJECTS: Array<Project> = [
  {
    slug: 'noun-api',
    number: '01',
    title: 'Noun API',
    category: 'Full-Stack / AI API Gateway',
    description:
      'A self-hosted, OpenAI-compatible AI API manager and gateway that handles encrypted upstream provider keys, health-aware key rotation, automatic 429/quota failover, SSE streaming, and usage analytics.',
    tags: ['FastAPI', 'PostgreSQL', 'React'],
    highlights: [
      'OpenAI-compatible gateway with AES-256-GCM key encryption and health-aware round-robin key rotation',
      'Automatic 429/quota failover, SSE streaming, per-application rate limits, and request logging',
      'Cross-platform management dashboard built with React (Vite) and Expo React Native',
    ],
    githubUrl: 'https://github.com/SreeSaranE/Noun-API',
    mediaKind: 'mobile',
    logo: nounApiLogo,
    images: [noun1Img, noun2Img, noun3Img],
  },
  {
    slug: 'feedme',
    number: '02',
    title: 'FeedMe',
    category: 'Mobile / AI News Digest',
    description:
      'FeedMe is an AI-powered RSS reader that fetches, deduplicates, and summarizes news feeds once on a centralized backend, syncing structured digests (key takeaways and significance analysis) to an offline-first mobile app.',
    tags: ['FastAPI', 'React Native (Expo)', 'Supabase'],
    highlights: [
      'Centralized FastAPI (Python) backend fetches, deduplicates, and summarizes RSS feeds once',
      'Offline-first React Native (Expo) app built with TypeScript and expo-sqlite',
      'Powered by Supabase for PostgreSQL storage and authentication',
    ],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
    mediaKind: 'mobile',
    logo: feedmeLogo,
    images: [feed2Img, feed1Img, feed3Img],
  },
  {
    slug: 'articalize',
    number: '03',
    title: 'Articalize',
    category: 'Mobile / AI Reader',
    description:
      'A minimal, offline-first reading list app that lets you save, organize, and read web articles clutter-free with on-device Google Gemini AI summarization.',
    tags: ['React Native', 'Expo', 'Mozilla Readability'],
    highlights: [
      'Extracts clean article text using Mozilla Readability',
      'Generates concise summaries with on-device Google Gemini AI',
      'Offline-first reading list for distraction-free mobile reading',
    ],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
    mediaKind: 'mobile',
    logo: articalizeLogo,
    images: [arti2Img, arti1Img, arti3Img],
  },
  {
    slug: 'tubeme',
    number: '04',
    title: 'TubeMe',
    category: 'Full-Stack / Media Archiving',
    description:
      'A self-hosted web application for browsing, searching, downloading, and managing YouTube videos and channels without third-party tracking.',
    tags: ['Python', 'Full-Stack Web', 'Self-Hosted'],
    highlights: [
      'Self-hosted web app for browsing, searching, and archiving channels',
      'Downloads and streams videos locally without third-party tracking',
      'Built with a Python backend and clean full-stack web interface',
    ],
    githubUrl: 'https://github.com/SreeSaranE/TubeMe',
    mediaKind: 'desktop',
    logo: tubemeLogo,
    images: [tubemeImg],
  },
];
