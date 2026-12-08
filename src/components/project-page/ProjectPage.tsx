import { ArrowUpRight } from 'lucide-react';
import feedmeImg from '../../assets/feedme.webp';
import tubemeImg from '../../assets/tubeme.webp';
import articalizeImg from '../../assets/articalize.webp';
import './ProjectPage.css';

interface Project {
  number: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  githubUrl: string;
  image?: string;
}

const PROJECTS: Project[] = [
  {
    number: '01',
    title: 'Articalize',
    category: 'Mobile / AI Reader',
    description:
      'A minimal, offline-first reading list app that lets you save, organize, and read web articles clutter-free with on-device Google Gemini AI summarization.',
    tags: ['React Native', 'Expo', 'Mozilla Readability'],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
    image: articalizeImg,
  },
  {
    number: '02',
    title: 'FeedMe',
    category: 'Mobile / AI News Digest',
    description:
      'A standalone Expo React Native app that fetches RSS feeds, filters developments, and delivers daily structured digests using Google Gemini.',
    tags: ['React Native', 'Expo', 'rss-parser'],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
    image: feedmeImg,
  },
  {
    number: '03',
    title: 'TubeMe',
    category: 'Full-Stack / Media Archiving',
    description:
      'A self-hosted web application for browsing, searching, downloading, and managing YouTube videos and channels without third-party tracking.',
    tags: ['Python', 'Full-Stack Web', 'YouTube API', 'Media Streaming', 'Self-Hosted'],
    githubUrl: 'https://github.com/SreeSaranE/TubeMe',
    image: tubemeImg,
  },
];

function ProjectPage() {
  return (
    <div className="home-container">
      <div className="more-projects-contain">
        {/* Rekhchand Sahu Heading Style */}
        <div className="more-projects-heading">
          <h1 className="h2-tag">( Works )</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            A curated index of production systems, offline-first mobile applications, and open-source tooling.
          </p>
        </div>

        {/* Rekhchand Sahu "More Projects" Table List */}
        <div className="more-projects-list" role="list">
          {PROJECTS.map((project) => (
            <a
              key={project.number}
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="more-project-item"
              role="listitem"
            >
              {/* Title & Description Column */}
              <div className="mp-info">
                <h2 className="mp-title">
                  <span className="mp-number">{project.number}.</span>
                  {project.title}
                </h2>
                <p className="mp-desc">{project.description}</p>
              </div>

              {/* Tags Column */}
              <div className="mp-tags">
                {project.tags.map((tag) => (
                  <span key={tag} className="mp-tag">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Arrow Column */}
              <div className="mp-arrow">
                <ArrowUpRight size={18} />
              </div>

              {/* Floating Image Preview on Hover */}
              {project.image && (
                <div className="mp-preview-floating">
                  <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
                </div>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectPage;