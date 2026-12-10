import feed1Img from '../../assets/new/feed-1.webp';
import feed2Img from '../../assets/new/feed-2.webp';
import feed3Img from '../../assets/new/feed-3.webp';
import arti1Img from '../../assets/new/arti-1.webp';
import arti2Img from '../../assets/new/arti-2.webp';
import arti3Img from '../../assets/new/arti-3.webp';
import tubemeImg from '../../assets/tubeme.webp';

export type ProjectMediaKind = 'mobile' | 'desktop';

export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  description: string;
  tags: Array<string>;
  githubUrl: string;
  mediaKind: ProjectMediaKind;
  images: Array<string>;
}

export const PROJECTS: Array<Project> = [
  {
    slug: 'feedme',
    number: '01',
    title: 'FeedMe',
    category: 'Mobile / AI News Digest',
    description:
      'A standalone Expo React Native app that fetches RSS feeds, filters developments, and delivers daily structured digests using Google Gemini.',
    tags: ['React Native', 'Expo', 'rss-parser'],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
    mediaKind: 'mobile',
    images: [feed2Img, feed1Img, feed3Img],
  },
  {
    slug: 'articalize',
    number: '02',
    title: 'Articalize',
    category: 'Mobile / AI Reader',
    description:
      'A minimal, offline-first reading list app that lets you save, organize, and read web articles clutter-free with on-device Google Gemini AI summarization.',
    tags: ['React Native', 'Expo', 'Mozilla Readability'],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
    mediaKind: 'mobile',
    images: [arti2Img, arti1Img, arti3Img],
  },
  {
    slug: 'tubeme',
    number: '03',
    title: 'TubeMe',
    category: 'Full-Stack / Media Archiving',
    description:
      'A self-hosted web application for browsing, searching, downloading, and managing YouTube videos and channels without third-party tracking.',
    tags: ['Python', 'Full-Stack Web', 'YouTube API', 'Media Streaming', 'Self-Hosted'],
    githubUrl: 'https://github.com/SreeSaranE/TubeMe',
    mediaKind: 'desktop',
    images: [tubemeImg],
  },
];

export function getProjectBySlug(slug: string | undefined): Project | undefined {
  if (!slug) {
    return undefined;
  }
  return PROJECTS.find((project) => project.slug === slug);
}
