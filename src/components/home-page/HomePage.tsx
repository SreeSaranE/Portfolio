import { Link } from 'react-router-dom';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      {/* Eyebrow */}
      <p className="hero-eyebrow">
        Hey, I&apos;m <del className="strike-word">Batman</del> Sreesaran E
      </p>

      {/* Main Display Lead */}
      <h1 className="hero-lead">
        Currently building scalable systems under{' '}
        <del className="strike-word">S.H.I.E.L.D.</del>{' '}
        <span>Silicon Instructors</span> as a{' '}
        <del className="strike-word">Secret Agent</del>{' '}
        <span>Software Engineer.</span>
      </h1>

      {/* Narrative Body */}
      <div className="hero-body">
        <p>
          When I&apos;m not shipping production systems in <strong>Python</strong>, <strong>C#</strong>, and <strong>React</strong>, I spend my cycles orchestrating multi-container <strong>Docker homelabs</strong>, running local LLMs with <strong>Ollama</strong>, and daily driving <strong>Arch Linux</strong> (<del className="strike-word">btw</del>).
        </p>

        <p>
          I build software focused on speed, privacy, and digital sovereignty—taking the <del className="strike-word">red pill</del> into offline-first applications, self-hosted media systems, and clean reader interfaces that respect user attention.
        </p>

        <p>
          In my free time, when I&apos;m not taming <del className="strike-word">Night Furies</del> complex distributed architectures, I explore edge computer vision, open-source tooling, and the evolving frontier of local AI.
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