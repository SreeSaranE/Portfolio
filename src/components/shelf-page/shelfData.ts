// App Logos
import dockerLogo from '../../assets/apps/docker.webp';
import enteLogo from '../../assets/apps/ente.webp';
import feederLogo from '../../assets/apps/feeder.webp';
import foldLogo from '../../assets/apps/fold.webp';
import heliumLogo from '../../assets/apps/helium.webp';
import immichLogo from '../../assets/apps/immich.webp';
import jellyfinLogo from '../../assets/apps/jellyfin.webp';
import lapLogo from '../../assets/apps/lap.webp';
import mobileLogo from '../../assets/apps/mobile.webp';
import n8nLogo from '../../assets/apps/n8n.webp';
import obsidianLogo from '../../assets/apps/obsidian.webp';
import obtainiumLogo from '../../assets/apps/obtainium.webp';
import ollamaLogo from '../../assets/apps/ollama.webp';
import paperlessLogo from '../../assets/apps/paperless.webp';
import protonLogo from '../../assets/apps/proton.webp';
import sealLogo from '../../assets/apps/seal.webp';
import syncthingLogo from '../../assets/apps/syncthing.webp';

export const APP_LOGOS = {
  mobile: mobileLogo,
  lap: lapLogo,
  docker: dockerLogo,
  seal: sealLogo,
  fold: foldLogo,
  obtainium: obtainiumLogo,
  'ente-auth': enteLogo,
  obsidian: obsidianLogo,
  feeder: feederLogo,
  proton: protonLogo,
  syncthing: syncthingLogo,
  helium: heliumLogo,
  immich: immichLogo,
  'paperless-ngx': paperlessLogo,
  jellyfin: jellyfinLogo,
  n8n: n8nLogo,
  ollama: ollamaLogo,
} satisfies Record<string, string>;

const APP_LOGO_MAP = new Map<string, string>(Object.entries(APP_LOGOS));

export function getAppLogo(id: string): string | undefined {
  return APP_LOGO_MAP.get(id);
}

/**
 * Square logos that sit inside round nodes: `bg` is the logo's own background
 * colour (fills the whole circle) and `zoom` crops away transparent margins.
 */
export const APP_LOGO_FIT = {
  jellyfin: { bg: '#000c26', zoom: 1 },
  'paperless-ngx': { bg: '#17541f', zoom: 1 },
  feeder: { bg: '#199053', zoom: 1.2 },
} satisfies Record<string, { bg: string; zoom: number }>;

const APP_LOGO_FIT_MAP = new Map<string, { bg: string; zoom: number }>(
  Object.entries(APP_LOGO_FIT),
);

export function getAppLogoFit(id: string): { bg: string; zoom: number } | undefined {
  return APP_LOGO_FIT_MAP.get(id);
}

export interface NodeDef {
  id: string;
  name: string;
  label: string;
  group: 'root' | 'hub' | 'leaf';
  parent?: string;
  category: string;
  role: string;
  description: string;
  url?: string;
}

export interface Edge {
  source: string;
  target: string;
}

export const NODE_DEFS: Array<NodeDef> = [
  // ── Root ──
  {
    id: 'sreesaran',
    name: 'Sreesaran',
    label: 'SREESARAN',
    group: 'root',
    category: 'Root Identity',
    role: 'Root Identity',
    description: 'A curated showcase of my favorite daily drivers and essential tools across mobile and workstation.',
  },

  // ── Device Hubs ──
  {
    id: 'mobile',
    name: 'mobile',
    label: 'mobile',
    group: 'hub',
    parent: 'sreesaran',
    category: 'Device Hub',
    role: 'Device Hub',
    description: 'Android daily driver environment and favorite open-source mobile tools.',
  },
  {
    id: 'lap',
    name: 'Lap',
    label: 'Lap',
    group: 'hub',
    parent: 'sreesaran',
    category: 'Device Hub',
    role: 'Device Hub',
    description: 'Workstation laptop running Arch Linux with Hyprland — favorite desktop environment.',
  },
  {
    id: 'docker',
    name: 'docker',
    label: 'docker',
    group: 'hub',
    parent: 'lap',
    category: 'Container Platform',
    role: 'Container Engine',
    description: 'Self-hosted Docker homelab running media, document archives, automation, and local AI workloads.',
    url: 'https://www.docker.com',
  },

  // ── Mobile Leaves ──
  {
    id: 'seal',
    name: 'seal',
    label: 'seal',
    group: 'leaf',
    parent: 'mobile',
    category: 'Media Downloader',
    role: 'Media Downloader',
    description: 'Material You video and audio downloader for Android powered by yt-dlp.',
    url: 'https://github.com/JunkFood02/Seal',
  },
  {
    id: 'fold',
    name: 'fold',
    label: 'fold',
    group: 'leaf',
    parent: 'mobile',
    category: 'Personal Finance',
    role: 'Personal Finance',
    description: 'Personal finance, net worth, and expense tracking app for India powered by RBI Account Aggregator.',
    url: 'https://fold.money',
  },
  {
    id: 'obtainium',
    name: 'obtainium',
    label: 'obtainium',
    group: 'leaf',
    parent: 'mobile',
    category: 'App Management',
    role: 'App Management',
    description: 'Open-source app manager that installs and updates Android APKs directly from upstream releases (GitHub, GitLab, F-Droid).',
    url: 'https://github.com/ImranR98/Obtainium',
  },
  {
    id: 'ente-auth',
    name: 'ente auth',
    label: 'ente auth',
    group: 'leaf',
    parent: 'mobile',
    category: 'Security / 2FA',
    role: 'Security & 2FA',
    description: 'End-to-end encrypted 2FA authenticator with cross-device sync and zero-knowledge privacy.',
    url: 'https://ente.io/auth',
  },
  {
    id: 'obsidian',
    name: 'obsidian',
    label: 'obsidian',
    group: 'leaf',
    parent: 'mobile',
    category: 'Knowledge Base',
    role: 'Knowledge Base',
    description: 'Local-first Markdown knowledge base, interconnected graph, and second brain.',
    url: 'https://obsidian.md',
  },
  {
    id: 'feeder',
    name: 'feeder',
    label: 'feeder',
    group: 'leaf',
    parent: 'mobile',
    category: 'RSS Reader',
    role: 'RSS Reader',
    description: 'Open-source, tracker-free RSS/Atom news feed reader for decentralized web reading.',
    url: 'https://github.com/spacecowboy/Feeder',
  },

  // ── Lap Leaves ──
  {
    id: 'proton',
    name: 'proton',
    label: 'proton',
    group: 'leaf',
    parent: 'lap',
    category: 'Privacy Suite',
    role: 'Privacy Suite',
    description: 'Encrypted email, VPN, drive, and calendar ecosystem guarded by Swiss privacy laws.',
    url: 'https://proton.me',
  },
  {
    id: 'syncthing',
    name: 'syncthing',
    label: 'syncthing',
    group: 'leaf',
    parent: 'lap',
    category: 'File Synchronization',
    role: 'File Synchronization',
    description: 'Continuous peer-to-peer decentralized folder synchronization between laptop and mobile.',
    url: 'https://syncthing.net',
  },
  {
    id: 'helium',
    name: 'helium',
    label: 'helium',
    group: 'leaf',
    parent: 'lap',
    category: 'Web Browser',
    role: 'Privacy Web Browser',
    description: 'Open-source, privacy-first desktop browser based on ungoogled-chromium with built-in ad-blocking and zero telemetry.',
    url: 'https://helium.computer',
  },

  // ── Docker Leaves ──
  {
    id: 'immich',
    name: 'immich',
    label: 'immich',
    group: 'leaf',
    parent: 'docker',
    category: 'Photo Management',
    role: 'Self-Hosted Photos',
    description: 'High-performance self-hosted photo and video backup solution with machine learning search.',
    url: 'https://immich.app',
  },
  {
    id: 'paperless-ngx',
    name: 'paperless-ngx',
    label: 'paperless-ngx',
    group: 'leaf',
    parent: 'docker',
    category: 'Document Archive',
    role: 'Document Archive',
    description: 'Self-hosted document management system with OCR that indexes physical paperwork digitally.',
    url: 'https://docs.paperless-ngx.com',
  },
  {
    id: 'jellyfin',
    name: 'jellyfin',
    label: 'jellyfin',
    group: 'leaf',
    parent: 'docker',
    category: 'Media Server',
    role: 'Media Streaming',
    description: 'Free and open-source media system that streams movies, shows, and music across devices.',
    url: 'https://jellyfin.org',
  },
  {
    id: 'n8n',
    name: 'n8n',
    label: 'n8n',
    group: 'leaf',
    parent: 'docker',
    category: 'Workflow Automation',
    role: 'Automation Platform',
    description: 'Fair-code workflow automation tool with self-hosted webhook triggers and multi-service pipelines.',
    url: 'https://n8n.io',
  },
  {
    id: 'ollama',
    name: 'ollama',
    label: 'ollama',
    group: 'leaf',
    parent: 'docker',
    category: 'Local AI / LLM',
    role: 'Local LLM Runner',
    description: 'Lightweight, extensible framework for running open-source large language models locally.',
    url: 'https://ollama.com',
  },
];

export const EDGES: Array<Edge> = [
  // Root -> Hubs
  { source: 'sreesaran', target: 'mobile' },
  { source: 'sreesaran', target: 'lap' },

  // mobile -> Mobile Leaves
  { source: 'mobile', target: 'seal' },
  { source: 'mobile', target: 'fold' },
  { source: 'mobile', target: 'obtainium' },
  { source: 'mobile', target: 'ente-auth' },
  { source: 'mobile', target: 'obsidian' },
  { source: 'mobile', target: 'feeder' },

  // lap -> Lap Leaves & Docker Sub-hub
  { source: 'lap', target: 'proton' },
  { source: 'lap', target: 'syncthing' },
  { source: 'lap', target: 'helium' },
  { source: 'lap', target: 'docker' },

  // docker -> Docker Leaves
  { source: 'docker', target: 'immich' },
  { source: 'docker', target: 'paperless-ngx' },
  { source: 'docker', target: 'jellyfin' },
  { source: 'docker', target: 'n8n' },
  { source: 'docker', target: 'ollama' },
];

export const MOBILE_TOOLS = NODE_DEFS.filter((n) => n.parent === 'mobile');
export const LAP_TOOLS = NODE_DEFS.filter((n) => n.parent === 'lap' && n.id !== 'docker');
export const DOCKER_TOOLS = NODE_DEFS.filter((n) => n.parent === 'docker');
