import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useMatch } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../common/Icons';
import './NavigationBar.css';

function isNode(target: EventTarget | null): target is Node {
  return target !== null && 'nodeType' in target && typeof target.nodeType === 'number';
}

function NavigationBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isProjectDetail = Boolean(useMatch('/works/:slug'));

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
      if (menuRef.current && (!isNode(e.target) || !menuRef.current.contains(e.target))) {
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

  return (
    <header className="site-header">
      {isProjectDetail && (
        <Link to="/works" className="header-back-link" onClick={handleClose}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to works</span>
        </Link>
      )}
      {/* Menu Anchor with in-page integrated panel (Olaolu pattern) */}
      <div className="header-menu-anchor" ref={menuRef}>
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

        <nav
          className={`olaolu-menu-plane ${isMenuOpen ? 'is-open' : ''}`}
          aria-label="Navigation Menu"
          aria-hidden={!isMenuOpen}
        >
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
          </div>
        </nav>
      </div>
    </header>
  );
}

export default NavigationBar;