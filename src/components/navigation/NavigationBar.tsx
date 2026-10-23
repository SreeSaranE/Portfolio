import { useState, useEffect, useRef } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon, CvIcon } from '../common/Icons';
import { useTheme } from '../../context/useTheme';
import './NavigationBar.css';

const RESUME_URL =
  'https://drive.google.com/file/d/1jRpsh4ehKAq8U6hkU2hzn5M0E-DZMbAB/view?usp=drive_link';

function NavigationBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { currentTheme, nextTheme, cycleTheme } = useTheme();

  // Close menu on ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  // Close menu when clicking anywhere outside of it
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleClose = () => {
    setIsMenuOpen(false);
  };

  const handleBrandClick = () => {
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="site-header">
      {/* Brand / Logo */}
      <Link
        to="/"
        className="header-brand"
        onClick={handleBrandClick}
        aria-label="Sreesaran E - Home"
      >
        <span className="brand-text">
          <span className="brand-latin">SREESARAN E</span>
          <span className="brand-tamil" lang="ta" aria-hidden="true">
            ஸ்ரீசரண் இ
          </span>
        </span>
      </Link>

      {/* Menu Anchor with in-page integrated white panel (Olaolu pattern) */}
      <div className="header-menu-anchor" ref={menuRef}>
        {/* Theme Color Switcher Circle Button - ONLY visible when menu is opened */}
        {isMenuOpen && (
          <button
            type="button"
            className="theme-circle-btn"
            onClick={cycleTheme}
            aria-label={`Background color is ${currentTheme.name}. Click to change to ${nextTheme.name} (${nextTheme.bg})`}
            title={`Switch background to ${nextTheme.bg}`}
          >
            <span
              className="theme-circle-preview"
              style={{ backgroundColor: nextTheme.bg }}
            />
          </button>
        )}

        {/* Persistent In-place Morphing Button: 2 lines -> X */}
        <button
          type="button"
          className={`olaolu-toggle-btn ${isMenuOpen ? 'toggle-open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          <span className="toggle-line toggle-line-top" />
          <span className="toggle-line toggle-line-bottom" />
        </button>

        {/* White Menu Plane merged into the page without modal blur */}
        <nav
          className={`olaolu-menu-plane ${isMenuOpen ? 'is-open' : ''}`}
          aria-label="Navigation Menu"
          aria-hidden={!isMenuOpen}
        >
          {/* Top row with - Works aligned with the toggle button */}

          <div className="olaolu-menu-header">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `olaolu-menu-link ${isActive ? 'active' : ''}`
              }
              onClick={handleClose}
            >
              - Home
            </NavLink>

            {/* Spacer matching the exact size of the button above it */}
            <div className="olaolu-toggle-spacer" aria-hidden="true" />
          </div>

          <div className="olaolu-menu-header">
            <NavLink
              to="/works"
              className={({ isActive }) =>
                `olaolu-menu-link ${isActive ? 'active' : ''}`
              }
              onClick={handleClose}
            >
              - Works
            </NavLink>

            {/* Spacer matching the exact size of the button above it */}
            <div className="olaolu-toggle-spacer" aria-hidden="true" />
          </div>

          {/* Nav links */}
          <div className="olaolu-menu-group">
            <NavLink
              to="/shelf"
              className={({ isActive }) =>
                `olaolu-menu-link ${isActive ? 'active' : ''}`
              }
              onClick={handleClose}
            >
              - Shelf
            </NavLink>
          </div>

          {/* Hairline Divider */}
          <div className="olaolu-menu-divider" />

          {/* Contact Email */}
          <div className="olaolu-menu-email-wrap">
            <a
              href="mailto:sreesaran1007@gmail.com"
              className="olaolu-menu-email"
            >
              sreesaran1007@gmail.com
            </a>
          </div>

          {/* Social Coordinates */}
          <div className="olaolu-menu-social-row">
            <a
              href="https://github.com/SreeSaranE"
              target="_blank"
              rel="noopener noreferrer"
              className="olaolu-menu-social-link"
            >
              <GithubIcon size={16} />
              <span>Git</span>
            </a>
            <a
              href="https://www.linkedin.com/in/sreesaran"
              target="_blank"
              rel="noopener noreferrer"
              className="olaolu-menu-social-link"
            >
              <LinkedinIcon size={16} />
              <span>LinkedIn</span>
            </a>
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="olaolu-menu-social-link"
            >
              <CvIcon size={16} />
              <span>CV /</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default NavigationBar;