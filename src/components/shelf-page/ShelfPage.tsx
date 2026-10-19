import { ArrowUpRight } from 'lucide-react';
import './ShelfPage.css';

interface ShelfItem {
  name: string;
  role: string;
  url?: string;
}

const DAILY_DRIVER: ShelfItem[] = [
  { name: 'Arch Linux', role: 'Operating System' },
  { name: 'Hyprland', role: 'Wayland Compositor' },
];

const HOMELAB_SERVICES: ShelfItem[] = [
  { name: 'Ollama', role: 'Local LLMs', url: 'https://ollama.com' },
  { name: 'Immich', role: 'Photo & Video Backup', url: 'https://immich.app' },
  { name: 'Paperless-ngx', role: 'Document Archiving', url: 'https://docs.paperless-ngx.com' },
  { name: 'Jellyfin', role: 'Media Streaming', url: 'https://jellyfin.org' },
  { name: 'n8n', role: 'Workflow Automation', url: 'https://n8n.io' },
];

function ShelfPage() {
  return (
    <div className="home-container">
      {/* Page Header */}
      <header className="shelf-header">
        <h1 className="shelf-title">( Shelf )</h1>
        <p className="shelf-subtitle">
          A minimal index of my daily driver environment and self-hosted homelab services.
        </p>
      </header>

      {/* 01. Daily Driver */}
      <section className="shelf-section">
        <h2 className="shelf-section-title">01. Daily Driver</h2>
        <div className="shelf-simple-list">
          {DAILY_DRIVER.map((item) => (
            <div key={item.name} className="shelf-simple-row static">
              <span className="shelf-item-name">{item.name}</span>
              <span className="shelf-item-role">{item.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 02. Docker Homelab */}
      <section className="shelf-section">
        <h2 className="shelf-section-title">02. Docker Homelab</h2>
        <div className="shelf-simple-list">
          {HOMELAB_SERVICES.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="shelf-simple-row"
            >
              <span className="shelf-item-name">{item.name}</span>
              <div className="shelf-item-right">
                <span className="shelf-item-role">{item.role}</span>
                <ArrowUpRight size={16} className="shelf-item-arrow" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ShelfPage;
