import { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import feed1Img from '../../assets/new/feed-1.webp';
import feed2Img from '../../assets/new/feed-2.webp';
import feed3Img from '../../assets/new/feed-3.webp';
import arti1Img from '../../assets/new/arti-1.webp';
import arti2Img from '../../assets/new/arti-2.webp';
import arti3Img from '../../assets/new/arti-3.webp';
import tubemeImg from '../../assets/tubeme.webp';
import './ProjectPage.css';

interface Project {
  number: string;
  title: string;
  category: string;
  description: string;
  tags: Array<string>;
  githubUrl: string;
  image?: string;
  images?: [string, string, string];
}

const PROJECTS: Array<Project> = [
  {
    number: '01',
    title: 'FeedMe',
    category: 'Mobile / AI News Digest',
    description:
      'A standalone Expo React Native app that fetches RSS feeds, filters developments, and delivers daily structured digests using Google Gemini.',
    tags: ['React Native', 'Expo', 'rss-parser'],
    githubUrl: 'https://github.com/SreeSaranE/FeedMe',
    images: [feed2Img, feed1Img, feed3Img],
  },
  {
    number: '02',
    title: 'Articalize',
    category: 'Mobile / AI Reader',
    description:
      'A minimal, offline-first reading list app that lets you save, organize, and read web articles clutter-free with on-device Google Gemini AI summarization.',
    tags: ['React Native', 'Expo', 'Mozilla Readability'],
    githubUrl: 'https://github.com/SreeSaranE/Articalize',
    images: [arti2Img, arti1Img, arti3Img],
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

function isElement(target: EventTarget | null): target is Element {
  return target !== null && 'nodeType' in target && target.nodeType === Node.ELEMENT_NODE;
}

function ProjectPage() {
  const [zoomedPetal, setZoomedPetal] = useState<string | null>(null);

  useEffect(() => {
    if (!zoomedPetal) {
      return;
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (!(isElement(e.target) && e.target.closest('.mp-bloom-petal'))) {
        setZoomedPetal(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedPetal(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [zoomedPetal]);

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
              {project.images ? (
                <div className="mp-preview-floating mp-preview-floating--bloom" aria-hidden="true">
                  {project.images.map((src, idx) => {
                    const petalKey = `${project.number}-${idx}`;
                    const isZoomed = zoomedPetal === petalKey;

                    return (
                      <div
                        key={idx}
                        className={`mp-bloom-petal${isZoomed ? ' is-zoomed' : ''}`}
                        onClick={(e) => {
                          if (window.matchMedia('(hover: none)').matches) {
                            e.preventDefault();
                            e.stopPropagation();
                            setZoomedPetal((prev) => (prev === petalKey ? null : petalKey));
                          }
                        }}
                      >
                        <img
                          src={src}
                          alt=""
                          width={540}
                          height={1196}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                project.image && (
                  <div className="mp-preview-floating">
                    <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
                  </div>
                )
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectPage;