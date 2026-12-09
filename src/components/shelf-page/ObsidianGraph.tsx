import { useState, useEffect, useRef, useCallback } from 'react';
import { ExternalLink, Plus, Minus, RotateCcw, X, Info, User } from 'lucide-react';
import { APP_LOGOS, getAppLogo, getAppLogoFit, NODE_DEFS, EDGES } from './shelfData';
import type { NodeDef, Edge } from './shelfData';
import './ObsidianGraph.css';

interface CanvasTheme {
  bg: string;
  titleColor: string;
  borderColor: string;
  isDarkText: boolean;
}

function getSystemCanvasTheme(isDark: boolean): CanvasTheme {
  if (isDark) {
    return {
      bg: '#09090b',
      titleColor: '#fafafa',
      borderColor: '#3f3f46',
      isDarkText: false,
    };
  }
  return {
    bg: '#ffffff',
    titleColor: '#09090b',
    borderColor: '#d4d4d8',
    isDarkText: true,
  };
}

/* ─── Data Types ──────────────────────────────────────────────────────── */

interface SimNode extends NodeDef {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

/* ─── Helpers ─────────────────────────────────────────────────────────── */

function nodeRadius(group: string): number {
  if (group === 'root') {
    return 32;
  }
  if (group === 'hub') {
    return 26;
  }
  return 22;
}

/** Build adjacency list for quick neighbor lookup */
function buildAdjacency(edges: Array<Edge>): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const e of edges) {
    let sourceSet = adj.get(e.source);
    if (!sourceSet) {
      sourceSet = new Set();
      adj.set(e.source, sourceSet);
    }
    sourceSet.add(e.target);

    let targetSet = adj.get(e.target);
    if (!targetSet) {
      targetSet = new Set();
      adj.set(e.target, targetSet);
    }
    targetSet.add(e.source);
  }
  return adj;
}

const ADJACENCY = buildAdjacency(EDGES);
const DEF_MAP = new Map(NODE_DEFS.map((d) => [d.id, d]));

/* ─── Physics Constants ───────────────────────────────────────────────── */

const REPULSION_STRENGTH = 360;
const SPRING_LENGTH_ROOT_HUB = 100;
const SPRING_LENGTH_HUB_HUB = 85;
const SPRING_LENGTH_HUB_LEAF = 70;
const SPRING_STIFFNESS = 0.055;
const CENTER_GRAVITY = 0.012;
const VELOCITY_DECAY = 0.82;
const ALPHA_DECAY = 0.988;
const ALPHA_MIN = 0.001;
const COLLISION_PADDING = 10;

/**
 * Create initial node positions from the parent/child tree: the root sits at
 * the center, its children are spread evenly around it, and every other node's
 * children fan out in an arc pointing away from its own parent.
 */
function createNodes(w: number, h: number): Array<SimNode> {
  const children = new Map<string, Array<NodeDef>>();
  for (const def of NODE_DEFS) {
    if (!def.parent) {
      continue;
    }
    let list = children.get(def.parent);
    if (!list) {
      list = [];
      children.set(def.parent, list);
    }
    list.push(def);
  }

  const pos = new Map<string, { x: number; y: number }>();

  const place = (def: NodeDef, x: number, y: number, outward: number) => {
    pos.set(def.id, { x, y });
    const kids = children.get(def.id) ?? [];
    const n = kids.length;
    const isRoot = !def.parent;
    const arc = isRoot ? Math.PI * 2 : Math.min(Math.PI * 1.5, n * 0.9);

    kids.forEach((kid, i) => {
      const angle = isRoot
        ? Math.PI + (i / n) * arc
        : outward + (n === 1 ? 0 : (i / (n - 1) - 0.5) * arc);
      const r = isRoot
        ? SPRING_LENGTH_ROOT_HUB
        : (kid.group === 'hub' ? SPRING_LENGTH_HUB_HUB : SPRING_LENGTH_HUB_LEAF + (i % 2 === 0 ? 6 : -6));
      place(kid, x + Math.cos(angle) * r, y + Math.sin(angle) * r, angle);
    });
  };

  for (const root of NODE_DEFS.filter((d) => !d.parent)) {
    place(root, w / 2, h / 2, 0);
  }

  return NODE_DEFS.map((def) => {
    const p = pos.get(def.id) ?? { x: w / 2, y: h / 2 };
    return { ...def, x: p.x, y: p.y, vx: 0, vy: 0, radius: nodeRadius(def.group) };
  });
}

function stepSimulation(
  nodes: Array<SimNode>,
  alpha: number,
  cx: number,
  cy: number,
  dragNodeId: string | null,
): number {
  if (alpha < ALPHA_MIN) {
    return alpha;
  }

  const nodeMap = new Map<string, SimNode>();
  for (const n of nodes) {
    nodeMap.set(n.id, n);
  }

  // 1) Many-body repulsion (all pairs)
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist2 = dx * dx + dy * dy || 1;
      const dist = Math.sqrt(dist2);

      const force = (REPULSION_STRENGTH * alpha) / dist;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;

      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;

      // Collision: push apart if overlapping
      const minDist = a.radius + b.radius + COLLISION_PADDING;
      if (dist < minDist) {
        const push = ((minDist - dist) / dist) * 0.5 * alpha;
        const px = dx * push;
        const py = dy * push;
        a.x -= px;
        a.y -= py;
        b.x += px;
        b.y += py;
      }
    }
  }

  // 2) Spring (link) forces — pull connected nodes toward target distance
  for (const edge of EDGES) {
    const a = nodeMap.get(edge.source);
    const b = nodeMap.get(edge.target);
    if (!a || !b) {
      continue;
    }

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;

    const isRootHub = a.group === 'root' || b.group === 'root';
    const isHubHub = a.group === 'hub' && b.group === 'hub';
    const targetDist = isRootHub
      ? SPRING_LENGTH_ROOT_HUB
      : (isHubHub ? SPRING_LENGTH_HUB_HUB : SPRING_LENGTH_HUB_LEAF);
    const displacement = dist - targetDist;
    const force = displacement * SPRING_STIFFNESS * alpha;

    const fx = (dx / dist) * force;
    const fy = (dy / dist) * force;

    a.vx += fx;
    a.vy += fy;
    b.vx -= fx;
    b.vy -= fy;
  }

  // 3) Center gravity — gently pull everything toward center
  for (const node of nodes) {
    node.vx += (cx - node.x) * CENTER_GRAVITY * alpha;
    node.vy += (cy - node.y) * CENTER_GRAVITY * alpha;
  }

  // 4) Integrate velocity, apply friction
  for (const node of nodes) {
    if (node.id === dragNodeId) {
      node.vx = 0;
      node.vy = 0;
      continue;
    }
    node.vx *= VELOCITY_DECAY;
    node.vy *= VELOCITY_DECAY;
    node.x += node.vx;
    node.y += node.vy;
  }

  // 5) Alpha decay
  return alpha * ALPHA_DECAY;
}

/* ─── Component ───────────────────────────────────────────────────────── */

export function ObsidianGraph() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulation state
  const nodesRef = useRef<Array<SimNode>>([]);
  const alphaRef = useRef(1);
  const wakeRef = useRef<() => void>(() => {});
  const themeRef = useRef<CanvasTheme>(
    getSystemCanvasTheme(
      typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches,
    ),
  );

  // Preloaded image map
  const imageMapRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Transform (pan + zoom)
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  // Keep the whole graph framed until the user zooms, pans or drags
  const autoFitRef = useRef(true);

  // Interaction
  const hoveredIdRef = useRef<string | null>(null);
  const dragNodeIdRef = useRef<string | null>(null);
  const isPanningRef = useRef(false);
  const pointerStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number; worldX: number; worldY: number } | null>(null);
  const panVelRef = useRef({ x: 0, y: 0 });
  const lastPointerRef = useRef({ x: 0, y: 0, t: 0 });
  const nodeVelRef = useRef({ x: 0, y: 0 });

  // React UI state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNode = selectedId ? DEF_MAP.get(selectedId) ?? null : null;
  const [isHovering, setIsHovering] = useState(false);

  // Preload app icon images (redraw once each one arrives)
  useEffect(() => {
    const map = new Map<string, HTMLImageElement>();
    Object.entries(APP_LOGOS).forEach(([id, src]) => {
      const img = new Image();
      img.onload = () => wakeRef.current();
      img.src = src;
      map.set(id, img);
    });
    imageMapRef.current = map;
  }, []);

  // Keep canvas theme synced with system prefers-color-scheme
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = (isDark: boolean) => {
      themeRef.current = getSystemCanvasTheme(isDark);
      wakeRef.current();
    };
    sync(mq.matches);
    const onChange = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /** Ease zoom/pan toward a view that frames every node */
  const fitView = useCallback((ease = 0.12) => {
    const container = containerRef.current;
    const nodes = nodesRef.current;
    if (!container || nodes.length === 0) {
      return;
    }

    const { width: w, height: h } = container.getBoundingClientRect();
    const pad = 36;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x - n.radius);
      maxX = Math.max(maxX, n.x + n.radius);
      minY = Math.min(minY, n.y - n.radius);
      maxY = Math.max(maxY, n.y + n.radius + 22); // label below the node
    }

    const zoom = Math.min(1, Math.max(0.4, Math.min(
      (w - pad * 2) / (maxX - minX),
      (h - pad * 2) / (maxY - minY),
    )));
    const bx = (minX + maxX) / 2;
    const by = (minY + maxY) / 2;
    const target = { x: -zoom * (bx - w / 2), y: -zoom * (by - h / 2) };

    zoomRef.current += (zoom - zoomRef.current) * ease;
    panRef.current = {
      x: panRef.current.x + (target.x - panRef.current.x) * ease,
      y: panRef.current.y + (target.y - panRef.current.y) * ease,
    };
  }, []);

  /** Reheat the simulation (wake it up) */
  const reheat = useCallback((energy = 0.5) => {
    alphaRef.current = Math.max(alphaRef.current, energy);
    wakeRef.current();
  }, []);

  /* ─── Canvas drawing ─────────────────────────────────────────────────── */

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number) => {
    const theme = themeRef.current;
    const nodes = nodesRef.current;
    const cx = w / 2;
    const cy = h / 2;
    const z = zoomRef.current;
    const p = panRef.current;
    const hovId = hoveredIdRef.current;
    const hovNeighbors = hovId ? ADJACENCY.get(hovId) : null;

    const nodeMap = new Map<string, SimNode>();
    for (const n of nodes) {
      nodeMap.set(n.id, n);
    }

    ctx.save();
    ctx.clearRect(0, 0, w * dpr, h * dpr);
    ctx.scale(dpr, dpr);

    // Apply view transform: center + pan, then scale, then offset back
    ctx.translate(cx + p.x, cy + p.y);
    ctx.scale(z, z);
    ctx.translate(-cx, -cy);

    // ── Background dot grid ──
    const gridSpacing = 36;
    const gridPad = 500;
    ctx.fillStyle = theme.borderColor;
    ctx.globalAlpha = 0.3;
    for (let gx = cx - gridPad; gx <= cx + gridPad; gx += gridSpacing) {
      for (let gy = cy - gridPad; gy <= cy + gridPad; gy += gridSpacing) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }
    ctx.globalAlpha = 1;

    /** Helper: should a node be dimmed when another is hovered? */
    const isDimmed = (id: string): boolean => {
      if (!hovId || id === hovId) {
        return false;
      }
      return !hovNeighbors || !hovNeighbors.has(id);
    };

    /** Helper: is this edge connected to the hovered node? */
    const isEdgeHighlighted = (e: Edge): boolean => {
      if (!hovId) {
        return false;
      }
      return e.source === hovId || e.target === hovId;
    };

    // ── Draw edges ──
    for (const edge of EDGES) {
      const a = nodeMap.get(edge.source);
      const b = nodeMap.get(edge.target);
      if (!a || !b) {
        continue;
      }

      const highlighted = isEdgeHighlighted(edge);
      const dimmed = hovId !== null && !highlighted;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);

      if (highlighted) {
        ctx.strokeStyle = theme.titleColor;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.92;
      } else if (dimmed) {
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.08;
      } else {
        // Saturated themes (red, blue) have a translucent border colour that
        // vanishes against the background, so use the light title colour there.
        ctx.strokeStyle = theme.isDarkText ? theme.borderColor : theme.titleColor;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = theme.isDarkText ? 0.45 : 0.5;
      }
      ctx.stroke();
    }

    ctx.globalAlpha = 1;

    // ── Draw nodes ──
    for (const node of nodes) {
      const dim = isDimmed(node.id);
      const hovered = node.id === hovId;

      ctx.save();
      ctx.globalAlpha = dim ? 0.12 : 1;

      // Hover aura
      if (hovered && !dim) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 7, 0, Math.PI * 2);
        ctx.fillStyle = theme.titleColor;
        ctx.globalAlpha = 0.2;
        ctx.fill();
        ctx.globalAlpha = dim ? 0.12 : 1;
      }

      // Root concentric rings
      if (node.group === 'root' && !dim) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 8, 0, Math.PI * 2);
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.35;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const fit = getAppLogoFit(node.id);

      // Solid background circle: the logo's own colour for square logos, else white
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.id === 'sreesaran' ? theme.titleColor : (fit?.bg ?? '#ffffff');
      ctx.fill();

      if (node.id === 'sreesaran') {
        // User glyph (lucide "user" paths) in the page background colour
        const s = (node.radius * 1.15) / 24;
        ctx.save();
        ctx.translate(node.x - 12 * s, node.y - 12 * s);
        ctx.scale(s, s);
        ctx.strokeStyle = theme.bg;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(new Path2D('M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'));
        ctx.beginPath();
        ctx.arc(12, 7, 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        // Render App Icon Logo
        const img = imageMapRef.current.get(node.id);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius - 1, 0, Math.PI * 2);
          ctx.clip();

          // Square logos fill the circle edge to edge; others keep a small inset
          const r = fit ? node.radius * fit.zoom : node.radius - 2;
          ctx.drawImage(img, node.x - r, node.y - r, r * 2, r * 2);
          ctx.restore();
        }
      }

      // Outer border stroke
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      if (hovered) {
        ctx.strokeStyle = theme.titleColor;
        ctx.lineWidth = 2.4;
      } else if (node.group === 'root') {
        ctx.strokeStyle = theme.titleColor;
        ctx.lineWidth = 2.2;
      } else if (node.group === 'hub') {
        ctx.strokeStyle = theme.titleColor;
        ctx.lineWidth = 1.8;
      } else {
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = 1.4;
      }
      ctx.stroke();

      // ── Label ──
      const labelY = node.y + node.radius + 15;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (node.group === 'root') {
        ctx.font = '700 13px Inter, -apple-system, sans-serif';
      } else if (node.group === 'hub') {
        ctx.font = '600 12px Inter, -apple-system, sans-serif';
      } else {
        ctx.font = '500 11px Inter, -apple-system, sans-serif';
      }

      // Background pill for legibility
      const tw = ctx.measureText(node.label).width;
      const pillW = tw + 10;
      const pillH = 17;
      ctx.fillStyle = theme.bg;
      ctx.globalAlpha = dim ? 0.08 : 0.88;
      ctx.beginPath();
      ctx.roundRect(node.x - pillW / 2, labelY - pillH / 2, pillW, pillH, 4);
      ctx.fill();

      ctx.globalAlpha = dim ? 0.15 : 1;
      ctx.fillStyle = theme.titleColor;
      ctx.fillText(node.label, node.x, labelY);

      ctx.restore();
    }

    ctx.restore();
  }, []);

  /* ─── Main animation loop ────────────────────────────────────────────── */

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let rafId = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      if (nodesRef.current.length === 0) {
        nodesRef.current = createNodes(rect.width, rect.height);
        alphaRef.current = 1;
      }
    };

    resize();

    const observer = new ResizeObserver(() => {
      resize();
      reheat(0.3);
    });
    observer.observe(container);

    // Runs only while the simulation is hot; wake() restarts it on demand.
    const loop = () => {
      rafId = 0;

      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const dpr = window.devicePixelRatio || 1;

      alphaRef.current = stepSimulation(
        nodesRef.current,
        alphaRef.current,
        w / 2,
        h / 2,
        dragNodeIdRef.current,
      );
      if (autoFitRef.current) {
        fitView();
      } else if (!isPanningRef.current && !pinchRef.current) {
        const vx = panVelRef.current.x;
        const vy = panVelRef.current.y;
        if (Math.hypot(vx, vy) >= 0.25) {
          panRef.current = {
            x: panRef.current.x + vx,
            y: panRef.current.y + vy,
          };
          panVelRef.current = { x: vx * 0.91, y: vy * 0.91 };
        } else {
          panVelRef.current = { x: 0, y: 0 };
        }
      }
      draw(ctx, w, h, dpr);

      const hasMomentum = Math.hypot(panVelRef.current.x, panVelRef.current.y) >= 0.25;
      if (alphaRef.current >= ALPHA_MIN || hasMomentum) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const wake = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };
    wakeRef.current = wake;
    wake();

    return () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      wakeRef.current = () => {};
      observer.disconnect();
    };
  }, [draw, reheat, fitView]);

  /* ─── Non-passive Wheel Listener (Fixes Page Scrolling) ───────────────── */

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const onWheel = (e: WheelEvent) => {
      // Prevents the browser from scrolling the entire webpage
      e.preventDefault();
      e.stopPropagation();
      autoFitRef.current = false;

      const factor = e.deltaY < 0 ? 1.09 : 0.91;
      zoomRef.current = Math.min(2.5, Math.max(0.4, zoomRef.current * factor));
      reheat(0.12);
    };

    // { passive: false } allows e.preventDefault() to actually prevent page scroll!
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [reheat]);

  /* ─── Coordinate helpers ─────────────────────────────────────────────── */

  const clientToWorld = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) {
      return { x: 0, y: 0 };
    }

    const rect = container.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const z = zoomRef.current;
    const p = panRef.current;

    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    return {
      x: (sx - cx - p.x) / z + cx,
      y: (sy - cy - p.y) / z + cy,
    };
  }, []);

  const hitTest = useCallback((clientX: number, clientY: number, pointerType?: string): SimNode | null => {
    const { x, y } = clientToWorld(clientX, clientY);
    const nodes = nodesRef.current;
    const hitPad = pointerType === 'touch' ? 14 : 8;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = x - n.x;
      const dy = y - n.y;
      const hitR = n.radius + hitPad;
      if (dx * dx + dy * dy <= hitR * hitR) {
        return n;
      }
    }
    return null;
  }, [clientToWorld]);

  /* ─── Pointer handlers ───────────────────────────────────────────────── */

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    panVelRef.current = { x: 0, y: 0 };
    autoFitRef.current = false;

    if (activePointersRef.current.size === 2) {
      dragNodeIdRef.current = null;
      isPanningRef.current = false;
      const pts = [...activePointersRef.current.values()];
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      const world = clientToWorld(mx, my);
      pinchRef.current = {
        dist: Math.max(1, Math.hypot(dx, dy)),
        zoom: zoomRef.current,
        worldX: world.x,
        worldY: world.y,
      };
      return;
    }

    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...panRef.current };
    lastPointerRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    nodeVelRef.current = { x: 0, y: 0 };

    const hit = hitTest(e.clientX, e.clientY, e.pointerType);
    if (hit) {
      dragNodeIdRef.current = hit.id;
      setSelectedId(hit.id);
      reheat(0.6);
    } else {
      isPanningRef.current = true;
    }
  }, [clientToWorld, hitTest, reheat]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch-to-zoom anchored at midpoint
    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const container = containerRef.current;
      if (!container) {
        return;
      }
      const pts = [...activePointersRef.current.values()];
      const dist = Math.max(1, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      const nextZoom = Math.min(2.5, Math.max(0.4, pinchRef.current.zoom * (dist / pinchRef.current.dist)));
      zoomRef.current = nextZoom;

      const rect = container.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const sx = mx - rect.left;
      const sy = my - rect.top;
      panRef.current = {
        x: sx - cx - (pinchRef.current.worldX - cx) * nextZoom,
        y: sy - cy - (pinchRef.current.worldY - cy) * nextZoom,
      };
      wakeRef.current();
      return;
    }

    const now = performance.now();
    const dt = Math.max(4, now - lastPointerRef.current.t);
    const stepX = e.clientX - lastPointerRef.current.x;
    const stepY = e.clientY - lastPointerRef.current.y;

    // Dragging a node 1:1
    if (dragNodeIdRef.current) {
      const { x, y } = clientToWorld(e.clientX, e.clientY);
      const node = nodesRef.current.find((n) => n.id === dragNodeIdRef.current);
      if (node) {
        const frameScale = 16.67 / dt;
        const z = zoomRef.current;
        nodeVelRef.current = {
          x: nodeVelRef.current.x * 0.5 + ((stepX / z) * frameScale) * 0.5,
          y: nodeVelRef.current.y * 0.5 + ((stepY / z) * frameScale) * 0.5,
        };
        node.x = x;
        node.y = y;
        reheat(0.35);
      }
      lastPointerRef.current = { x: e.clientX, y: e.clientY, t: now };
      return;
    }

    // Panning the canvas 1:1
    if (isPanningRef.current) {
      const frameScale = 16.67 / dt;
      panVelRef.current = {
        x: panVelRef.current.x * 0.5 + (stepX * frameScale) * 0.5,
        y: panVelRef.current.y * 0.5 + (stepY * frameScale) * 0.5,
      };
      lastPointerRef.current = { x: e.clientX, y: e.clientY, t: now };
      panRef.current = {
        x: panStartRef.current.x + (e.clientX - pointerStartRef.current.x),
        y: panStartRef.current.y + (e.clientY - pointerStartRef.current.y),
      };
      wakeRef.current();
      return;
    }

    // Hover detection (mouse only to avoid phantom touch hover)
    if (e.pointerType !== 'mouse') {
      return;
    }
    const hit = hitTest(e.clientX, e.clientY, e.pointerType);
    const newId = hit ? hit.id : null;
    if (newId !== hoveredIdRef.current) {
      hoveredIdRef.current = newId;
      setIsHovering(newId !== null);
      reheat(0.15);
    }
  }, [clientToWorld, hitTest, reheat]);

  const handlePointerLeave = useCallback(() => {
    if (hoveredIdRef.current === null) {
      return;
    }
    hoveredIdRef.current = null;
    setIsHovering(false);
    reheat(0.15);
  }, [reheat]);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ok */ }
    activePointersRef.current.delete(e.pointerId);

    // Seamless transition from 2-finger pinch back to 1-finger pan
    if (pinchRef.current) {
      pinchRef.current = null;
      if (activePointersRef.current.size === 1) {
        const [remaining] = activePointersRef.current.values();
        pointerStartRef.current = { x: remaining.x, y: remaining.y };
        panStartRef.current = { ...panRef.current };
        lastPointerRef.current = { x: remaining.x, y: remaining.y, t: performance.now() };
        panVelRef.current = { x: 0, y: 0 };
        isPanningRef.current = true;
      }
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const recentMove = performance.now() - lastPointerRef.current.t < 80;

    if (dragNodeIdRef.current) {
      if (!reducedMotion && recentMove) {
        const node = nodesRef.current.find((n) => n.id === dragNodeIdRef.current);
        if (node) {
          node.vx = Math.max(-18, Math.min(18, nodeVelRef.current.x));
          node.vy = Math.max(-18, Math.min(18, nodeVelRef.current.y));
        }
      }
      dragNodeIdRef.current = null;
      reheat(0.25);
    }

    if (isPanningRef.current) {
      isPanningRef.current = false;
      if (!reducedMotion && recentMove) {
        panVelRef.current = {
          x: Math.max(-36, Math.min(36, panVelRef.current.x)),
          y: Math.max(-36, Math.min(36, panVelRef.current.y)),
        };
        wakeRef.current();
      } else {
        panVelRef.current = { x: 0, y: 0 };
      }
    }
  }, [reheat]);

  /* ─── HUD Controls ──────────────────────────────────────────────────── */

  const handleZoomIn = () => {
    autoFitRef.current = false;
    panVelRef.current = { x: 0, y: 0 };
    zoomRef.current = Math.min(2.5, zoomRef.current * 1.2);
    reheat(0.15);
  };

  const handleZoomOut = () => {
    autoFitRef.current = false;
    panVelRef.current = { x: 0, y: 0 };
    zoomRef.current = Math.max(0.4, zoomRef.current / 1.2);
    reheat(0.15);
  };

  const handleResetView = () => {
    autoFitRef.current = true;
    panVelRef.current = { x: 0, y: 0 };
    reheat(0.5);
  };

  /* ─── Render ─────────────────────────────────────────────────────────── */

  const selectedLogo = selectedNode ? getAppLogo(selectedNode.id) : undefined;
  const selectedFit = selectedNode ? getAppLogoFit(selectedNode.id) : undefined;

  return (
    <div className="obsidian-graph-wrapper" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className={`obsidian-graph-canvas ${isHovering ? 'hovering' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />

      {/* HUD Controls */}
      <div className="obsidian-hud-controls" aria-label="Graph Controls">
        <button type="button" className="obsidian-hud-btn" onClick={handleZoomIn} title="Zoom In" aria-label="Zoom In">
          <Plus size={16} />
        </button>
        <button type="button" className="obsidian-hud-btn" onClick={handleZoomOut} title="Zoom Out" aria-label="Zoom Out">
          <Minus size={16} />
        </button>
        <button type="button" className="obsidian-hud-btn" onClick={handleResetView} title="Reset View" aria-label="Reset View">
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Legend */}
      <div className="obsidian-graph-legend">
        <span className="legend-tag"><span className="legend-dot root" /> Root</span>
        <span className="legend-tag"><span className="legend-dot hub" /> Hub</span>
        <span className="legend-tag"><span className="legend-dot leaf" /> App / Tool</span>
      </div>

      {/* Selected Node Details Card with App Logo */}
      {selectedNode && (
        <div className="obsidian-node-card">
          <div className="node-card-header">
            {selectedNode.id === 'sreesaran' ? (
              <div className="node-card-thumb-wrap node-card-thumb-root">
                <User size={22} aria-hidden="true" />
              </div>
            ) : selectedLogo && (
              <div
                className="node-card-thumb-wrap"
                style={selectedFit && { backgroundColor: selectedFit.bg }}
              >
                <img
                  src={selectedLogo}
                  alt={selectedNode.label}
                  className="node-card-thumb-img"
                  style={selectedFit && { transform: `scale(${selectedFit.zoom})` }}
                />
              </div>
            )}
            <div className="node-card-title-group">
              <span className="node-card-category">{selectedNode.category}</span>
              <h3 className="node-card-title">{selectedNode.label}</h3>
            </div>
            <button
              type="button"
              className="node-card-close"
              onClick={() => setSelectedId(null)}
              aria-label="Close details"
            >
              <X size={14} />
            </button>
          </div>
          <p className="node-card-desc">{selectedNode.description}</p>
          <div className="node-card-footer">
            {selectedNode.parent && (
              <span className="node-card-parent">
                Connected to: <strong>{selectedNode.parent}</strong>
              </span>
            )}
            {selectedNode.url && (
              <a href={selectedNode.url} target="_blank" rel="noopener noreferrer" className="node-card-link">
                Inspect Tool <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Hint */}
      <div className="obsidian-drag-hint">
        <Info size={13} />
        <span>Drag nodes · Scroll inside to zoom · Click for info</span>
      </div>
    </div>
  );
}

export default ObsidianGraph;
