import { useState } from 'react';
import { ArrowUpRight, Network, List } from 'lucide-react';
import ObsidianGraph from './ObsidianGraph';
import {
  APP_LOGOS,
  APP_LOGO_FIT,
  MOBILE_TOOLS,
  LAP_TOOLS,
  DOCKER_TOOLS,
  type NodeDef,
} from './shelfData';
import './ShelfPage.css';

const SHELF_SECTIONS: { title: string; items: NodeDef[] }[] = [
  { title: '01. Mobile Ecosystem', items: MOBILE_TOOLS },
  { title: '02. Lap & Workstation', items: LAP_TOOLS },
  { title: '03. Docker & Self-Hosted Services', items: DOCKER_TOOLS },
];

function ShelfRow({ item }: { item: NodeDef }) {
  const logo = APP_LOGOS[item.id];
  const fit = APP_LOGO_FIT[item.id];

  const left = (
    <div className="shelf-item-left">
      {logo && (
        <div
          className="shelf-list-icon-wrap"
          style={fit && { backgroundColor: fit.bg }}
        >
          <img
            src={logo}
            alt={item.name}
            className="shelf-list-app-icon"
            style={fit && { transform: `scale(${fit.zoom})` }}
          />
        </div>
      )}
      <span className="shelf-item-name">{item.name}</span>
    </div>
  );

  if (item.url) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="shelf-simple-row"
      >
        {left}
        <div className="shelf-item-right">
          <span className="shelf-item-role">{item.role}</span>
          <ArrowUpRight size={16} className="shelf-item-arrow" />
        </div>
      </a>
    );
  }

  return (
    <div className="shelf-simple-row static">
      {left}
      <span className="shelf-item-role">{item.role}</span>
    </div>
  );
}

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
              These aren&apos;t the only apps I use — this is an interactive showcase of my favorite daily drivers and essential tools across mobile and workstation.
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
          {SHELF_SECTIONS.map((section) => (
            <section key={section.title} className="shelf-section">
              <h2 className="shelf-section-title">{section.title}</h2>
              <div className="shelf-simple-list">
                {section.items.map((item) => (
                  <ShelfRow key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default ShelfPage;
