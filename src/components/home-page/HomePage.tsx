import PixelBonsai from './PixelBonsai';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      <PixelBonsai />

      {/* Eyebrow */}
      <p className="hero-eyebrow">
        Hey, I&apos;m <del className="strike-word">Spider-Man</del> Sreesaran E
      </p>

      {/* Main Display Lead */}
      <h1 className="hero-lead">
        Software Engineer{' '}
        <span className="hero-lead-muted">
          at{' '}
          <a
            href="https://www.siliconinstructors.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-company-link"
          >
            Silicon Instructors
          </a>
          .
        </span>
      </h1>

      {/* Narrative Body */}
      <div className="hero-body">
        <p>
          At work, I build production systems in Python, C#, and React. On my own time, I make open-source, privacy-first software that runs locally on my Arch Linux homelab.
        </p>

        <p>
          Lately working on edge computer vision and developer tools.
        </p>
      </div>
    </div>
  );
}

export default HomePage;