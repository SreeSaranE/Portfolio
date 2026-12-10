import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, getProjectBySlug } from './projectsData';
import './ProjectDetailPage.css';

function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = getProjectBySlug(slug);

  if (!project) {
    return <Navigate to="/works" replace />;
  }

  const currentIndex = PROJECTS.findIndex((item) => item.slug === project.slug);
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

  return (
    <div className="home-container">
      <div className="project-detail">
        {/* Top Half: Project Images */}
        <section className="project-detail-media" aria-label={`${project.title} screenshots`}>
          {project.mediaKind === 'mobile' ? (
            <div className="project-media-mobile-grid">
              {project.images.map((src, idx) => (
                <div key={`${project.slug}-shot-${idx}`} className="project-media-mobile-frame">
                  <img
                    src={src}
                    alt={`${project.title} screen ${idx + 1}`}
                    width={540}
                    height={1196}
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          ) : (
            project.images[0] && (
              <div className="project-media-desktop-frame">
                <img
                  src={project.images[0]}
                  alt={`${project.title} interface preview`}
                  decoding="async"
                />
              </div>
            )
          )}
        </section>

        {/* Bottom Half: Project Description & Details */}
        <section className="project-detail-content">
          <p className="project-detail-eyebrow">
            {project.number} — {project.category}
          </p>

          <div className="project-detail-header">
            <h1 className="project-detail-title">{project.title}</h1>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-github-link"
            >
              <span>View on GitHub</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <p className="project-detail-desc">{project.description}</p>

          <ul className="project-detail-tags" aria-label="Technologies used">
            {project.tags.map((tag) => (
              <li key={tag} className="project-detail-tag">
                {tag}
              </li>
            ))}
          </ul>

          {nextProject && nextProject.slug !== project.slug && (
            <div className="project-detail-next-wrap">
              <Link to={`/works/${nextProject.slug}`} className="project-detail-next">
                <span className="project-detail-next-label">Next project</span>
                <span className="project-detail-next-title">
                  {nextProject.number}. {nextProject.title}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default ProjectDetailPage;
