import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PROJECTS } from './projectsData';
import './ProjectPage.css';

function ProjectPage() {
  return (
    <div className="home-container">
      <div className="works-contain">
        <div className="works-heading">
          <h1 className="h2-tag">( Works )</h1>
        </div>

        <ul className="works-grid">
          {PROJECTS.map((project) => (
            <li key={project.slug}>
              <Link to={`/works/${project.slug}`} className="work-card">
                <div className="work-card-media" aria-hidden="true">
                  {project.mediaKind === 'mobile' ? (
                    <div className="work-card-bloom">
                      {project.images.map((src, idx) => (
                        <div key={`${project.slug}-${idx}`} className="work-card-petal">
                          <img
                            src={src}
                            alt=""
                            width={540}
                            height={1196}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    project.images[0] && (
                      <img
                        src={project.images[0]}
                        alt=""
                        className="work-card-desktop-img"
                        loading="lazy"
                        decoding="async"
                      />
                    )
                  )}
                </div>

                <div className="work-card-footer">
                  <h2 className="work-card-title">
                    <span className="work-card-number">{project.number}.</span>
                    {project.title}
                  </h2>
                  <ArrowRight size={16} className="work-card-arrow" aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ProjectPage;
