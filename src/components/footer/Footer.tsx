import { GithubIcon, LinkedinIcon, CvIcon } from '../common/Icons';
import './Footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-left">
        <a
          href="mailto:sreesaran1007@gmail.com"
          style={{ fontWeight: '600', color: 'var(--title-color)' }}
        >
          sreesaran1007@gmail.com
        </a>
        <span style={{ color: 'var(--border-color)' }}>•</span>
        <span>Coimbatore, India</span>
      </div>

      <div className="footer-social-links">
        <a
          href="https://github.com/SreeSaranE"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-social-link"
        >
          <GithubIcon size={14} />
          <span>GH</span>
        </a>
        <a
          href="https://www.linkedin.com/in/sreesaran"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-social-link"
        >
          <LinkedinIcon size={14} />
          <span>IN</span>
        </a>
        <a
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-social-link"
        >
          <CvIcon size={14} />
          <span>CV</span>
        </a>
      </div>
    </footer>
  );
}

export default Footer;
