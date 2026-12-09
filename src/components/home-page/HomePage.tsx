import { Link } from 'react-router-dom';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      {/* Eyebrow */}
      <p className="hero-eyebrow">
        Hey, I&apos;m <del className="strike-word">Spider-Man</del> Sreesaran E
      </p>

      {/* Main Display Lead */}
      <h1 className="hero-lead">
        I build production systems at{' '}
        <del className="strike-word">S.H.I.E.L.D.</del>{' '}
        <span>Silicon Instructors</span> as a{' '}
        <del className="strike-word">Secret Agent</del>{' '}
        <span>Software Engineer.</span>
      </h1>

      {/* Narrative Body */}
      <div className="hero-body">
        <p>
          At work, I write Python, C#, and React. On my own projects, I build open-source, privacy-first software that runs locally and stays fast.
        </p>

        <p>
          My daily machine runs Arch Linux <del className="strike-word">btw</del> alongside a Docker homelab. I use it to run local LLMs with Ollama and host my own services.
        </p>

        <p>
          Lately, I have been working on <del className="strike-word">Night Furies</del> edge computer vision and developer tools.
        </p>

        {/* Direct Contact Action */}
        <div style={{ marginTop: '2.5rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <a
            className="contact-trigger"
            href="mailto:sreesaran1007@gmail.com"
          >
            Contact me
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 12.5 12.5 3.5M6 3.5h6.5V10" />
            </svg>
          </a>

          <Link
            to="/works"
            className="contact-trigger secondary"
          >
            See my works
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 12.5 12.5 3.5M6 3.5h6.5V10" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;