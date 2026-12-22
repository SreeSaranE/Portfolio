import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from './projectsData';
import './ProjectPage.css';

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

        <div className="works-specimen-grid">
          {PROJECTS.map((project) => (
            <a
              key={project.slug}
              data-project={project.slug}
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="works-specimen-cell"
            >
              <div className="works-specimen-top">
                <span className="works-specimen-num">{project.number}</span>
                <span className="works-specimen-cat">{project.category}</span>
              </div>

              <div className="works-specimen-main">
                <div className="works-specimen-mark-row">
                  <span className="works-specimen-symbol" aria-hidden="true">
                    {project.symbol}
                  </span>
                  <h2 className="works-specimen-title">{project.title}</h2>
                </div>
                <p className="works-specimen-desc">{project.description}</p>
              </div>

              <div className="works-specimen-bottom">
                <span className="works-specimen-stack">{project.tags.join(' · ')}</span>
                <ArrowUpRight size={15} className="works-specimen-arrow" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectPage;
