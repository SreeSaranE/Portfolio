import { useState } from 'react';
import { ArrowUpRight, Network, List } from 'lucide-react';
import ObsidianGraph from './ObsidianGraph';
import { APP_LOGOS, APP_LOGO_FIT, MOBILE_TOOLS, LAP_TOOLS, DOCKER_TOOLS } from './shelfData';
import './ShelfPage.css';

function ShelfPage() {
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');

  return (
    <div className="home-container">
      {/* Page Header */}
      <header className="shelf-header">
        <div className="shelf-header-top">
          <div>
            <h1 className="shelf-title">( Shelf )</h1>
            <p className="shelf-subtitle">
              These aren't the only apps I use — this is an interactive showcase of my favorite daily drivers and essential tools across mobile and workstation.
            </p>
          </div>

          {/* View Mode Switcher */}
          <div className="shelf-view-switcher" role="tablist" aria-label="View Mode">
            <button
              type="button"
              className={`shelf-switch-btn ${viewMode === 'graph' ? 'active' : ''}`}
              onClick={() => setViewMode('graph')}
              role="tab"
              aria-selected={viewMode === 'graph'}
            >
              <Network size={14} />
              <span>Graph</span>
            </button>
            <button
              type="button"
              className={`shelf-switch-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              role="tab"
              aria-selected={viewMode === 'list'}
            >
              <List size={14} />
              <span>List</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: Graph or List */}
      {viewMode === 'graph' ? (
        <section className="shelf-graph-section" aria-label="Obsidian Graph View">
          <ObsidianGraph />
        </section>
      ) : (
        <div className="shelf-list-view">
          {/* Mobile Tools */}
          <section className="shelf-section">
            <h2 className="shelf-section-title">01. Mobile Ecosystem</h2>
            <div className="shelf-simple-list">
              {MOBILE_TOOLS.map((item) =>
                item.url ? (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shelf-simple-row"
                  >
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <div className="shelf-item-right">
                      <span className="shelf-item-role">{item.role}</span>
                      <ArrowUpRight size={16} className="shelf-item-arrow" />
                    </div>
                  </a>
                ) : (
                  <div key={item.id} className="shelf-simple-row static">
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <span className="shelf-item-role">{item.role}</span>
                  </div>
                )
              )}
            </div>
          </section>

          {/* Lap Tools */}
          <section className="shelf-section">
            <h2 className="shelf-section-title">02. Lap & Workstation</h2>
            <div className="shelf-simple-list">
              {LAP_TOOLS.map((item) =>
                item.url ? (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shelf-simple-row"
                  >
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <div className="shelf-item-right">
                      <span className="shelf-item-role">{item.role}</span>
                      <ArrowUpRight size={16} className="shelf-item-arrow" />
                    </div>
                  </a>
                ) : (
                  <div key={item.id} className="shelf-simple-row static">
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <span className="shelf-item-role">{item.role}</span>
                  </div>
                )
              )}
            </div>
          </section>

          {/* Docker & Homelab Services */}
          <section className="shelf-section">
            <h2 className="shelf-section-title">03. Docker & Self-Hosted Services</h2>
            <div className="shelf-simple-list">
              {DOCKER_TOOLS.map((item) =>
                item.url ? (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shelf-simple-row"
                  >
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <div className="shelf-item-right">
                      <span className="shelf-item-role">{item.role}</span>
                      <ArrowUpRight size={16} className="shelf-item-arrow" />
                    </div>
                  </a>
                ) : (
                  <div key={item.id} className="shelf-simple-row static">
                    <div className="shelf-item-left">
                      {APP_LOGOS[item.id] && (
                        <div
                          className="shelf-list-icon-wrap"
                          style={APP_LOGO_FIT[item.id] && { backgroundColor: APP_LOGO_FIT[item.id].bg }}
                        >
                          <img
                            src={APP_LOGOS[item.id]}
                            alt={item.name}
                            className="shelf-list-app-icon"
                            style={APP_LOGO_FIT[item.id] && { transform: `scale(${APP_LOGO_FIT[item.id].zoom})` }}
                          />
                        </div>
                      )}
                      <span className="shelf-item-name">{item.name}</span>
                    </div>
                    <span className="shelf-item-role">{item.role}</span>
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default ShelfPage;
