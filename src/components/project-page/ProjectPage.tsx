import { ArrowUpRight } from 'lucide-react';
import { TechIcon } from '../common/TechIcon';
import { PROJECTS } from './projectsData';
import './ProjectPage.css';

function getShortLabel(tag: string): string {
  switch (tag) {
    case 'PostgreSQL':
      return 'Postgres';
    case 'React Native (Expo)':
      return 'Expo';
    case 'Mozilla Readability':
      return 'Readability';
    case 'Full-Stack Web':
      return 'Web';
    default:
      return tag;
  }
}

function ProjectPage() {
  return (
    <div className="home-container">
      <div className="works-contain">
        <header className="works-heading">
          <h1 className="h2-tag">( Works )</h1>
          <p className="works-subtitle">
            Selected open-source, privacy-first projects I&apos;ve built across AI tools, mobile apps, and self-hosted software.
          </p>
        </header>

        <div className="works-grid">
          {PROJECTS.map((project) => (
            <a
              key={project.slug}
              data-project={project.slug}
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="works-item"
            >
              <div className="works-top">
                <div className="works-brand">
                  <div className="works-logo-wrap" aria-hidden="true">
                    <img
                      src={project.logo}
                      alt=""
                      width={800}
                      height={800}
                      className="works-logo"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <div className="works-item-heading">
                    <h2 className="works-title">{project.title}</h2>
                    <p className="works-category">{project.category}</p>
                  </div>
                </div>

                <span className="works-number">{project.number}</span>
              </div>

              <p className="works-desc">{project.description}</p>

              <div className="works-footer">
                <div className="works-stack">
                  {project.tags.map((tag) => (
                    <span key={tag} className="works-stack-item">
                      <span className="works-stack-bracket" aria-hidden="true">[</span>
                      <span className="works-stack-content">
                        <TechIcon tag={tag} size={13} className="works-stack-icon" />
                        <span>{getShortLabel(tag)}</span>
                      </span>
                      <span className="works-stack-bracket" aria-hidden="true">]</span>
                    </span>
                  ))}
                </div>
                <span className="works-cta">
                  <span>GitHub</span>
                  <ArrowUpRight size={14} className="works-arrow" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectPage;
