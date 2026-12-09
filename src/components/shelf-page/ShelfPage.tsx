import { useState } from 'react';
import { Network, List } from 'lucide-react';
import ObsidianGraph from './ObsidianGraph';
import ExpandableShelfList from './ExpandableShelfList';
import { MOBILE_TOOLS, LAP_TOOLS, DOCKER_TOOLS } from './shelfData';
import type { NodeDef } from './shelfData';
import './ShelfPage.css';

const SHELF_SECTIONS: Array<{ title: string; items: Array<NodeDef> }> = [
  { title: '01. Mobile Ecosystem', items: MOBILE_TOOLS },
  { title: '02. Lap & Workstation', items: LAP_TOOLS },
  { title: '03. Docker & Self-Hosted Services', items: DOCKER_TOOLS },
];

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
        <ExpandableShelfList sections={SHELF_SECTIONS} />
      )}
    </div>
  );
}

export default ShelfPage;
