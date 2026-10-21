import { useState, useEffect, useRef, useCallback } from 'react';
import { ExternalLink, Plus, Minus, RotateCcw, X, Info } from 'lucide-react';
import { useTheme } from '../../context/useTheme';
import { APP_LOGOS, NODE_DEFS, EDGES, type NodeDef, type Edge } from './shelfData';
import './ObsidianGraph.css';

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
  if (group === 'root') return 26;
  if (group === 'hub') return 22;
  return 18;
}

/** Build adjacency list for quick neighbor lookup */
function buildAdjacency(edges: Edge[]): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const e of edges) {
    if (!adj.has(e.source)) adj.set(e.source, new Set());
    if (!adj.has(e.target)) adj.set(e.target, new Set());
    adj.get(e.source)!.add(e.target);
    adj.get(e.target)!.add(e.source);
  }
  return adj;
}

const ADJACENCY = buildAdjacency(EDGES);

/** Create initial node positions in orbital layout */
function createNodes(w: number, h: number): SimNode[] {
  const cx = w / 2;
  const cy = h / 2;

  return NODE_DEFS.map((def) => {
    let x = cx;
    let y = cy;

    if (def.id === 'sreesaran') {
      // center
    } else if (def.id === 'mobile') {
      x = cx - 180;
      y = cy - 20;
    } else if (def.id === 'lap') {
      x = cx + 140;
      y = cy - 40;
    } else if (def.id === 'docker') {
      x = cx + 290;
      y = cy + 60;
    } else if (def.parent === 'mobile') {
      const siblings = NODE_DEFS.filter((n) => n.parent === 'mobile');
      const idx = siblings.findIndex((n) => n.id === def.id);
      const angle = ((idx / siblings.length) * Math.PI * 2) - Math.PI * 0.6;
      const r = 130 + (idx % 2 === 0 ? 12 : -12);
      x = cx - 180 + Math.cos(angle) * r;
      y = cy - 20 + Math.sin(angle) * r;
    } else if (def.parent === 'lap' && def.id !== 'docker') {
      const siblings = NODE_DEFS.filter((n) => n.parent === 'lap' && n.id !== 'docker');
      const idx = siblings.findIndex((n) => n.id === def.id);
      const angle = ((idx / siblings.length) * Math.PI * 1.2) - Math.PI * 0.9;
      const r = 110 + (idx % 2 === 0 ? 10 : -10);
      x = cx + 140 + Math.cos(angle) * r;
      y = cy - 40 + Math.sin(angle) * r;
    } else if (def.parent === 'docker') {
      const siblings = NODE_DEFS.filter((n) => n.parent === 'docker');
      const idx = siblings.findIndex((n) => n.id === def.id);
      const angle = ((idx / siblings.length) * Math.PI * 2) + Math.PI * 0.2;
      const r = 110 + (idx % 2 === 0 ? 10 : -10);
      x = cx + 290 + Math.cos(angle) * r;
      y = cy + 60 + Math.sin(angle) * r;
    }

    return {
      ...def,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: nodeRadius(def.group),
    };
  });
}

/* ─── Physics Constants ───────────────────────────────────────────────── */

const REPULSION_STRENGTH = 900;
const SPRING_LENGTH_ROOT_HUB = 165;
const SPRING_LENGTH_HUB_LEAF = 115;
const SPRING_STIFFNESS = 0.055;
const CENTER_GRAVITY = 0.012;
const VELOCITY_DECAY = 0.82;
const ALPHA_DECAY = 0.988;
const ALPHA_MIN = 0.001;
const COLLISION_PADDING = 14;

/* ─── Component ───────────────────────────────────────────────────────── */

export function ObsidianGraph() {
  const { currentTheme } = useTheme();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulation state
  const nodesRef = useRef<SimNode[]>([]);
  const alphaRef = useRef(1);
  const animRef = useRef<number>(0);
  const themeRef = useRef(currentTheme);

  // Preloaded image map
  const imageMapRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Transform (pan + zoom)
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });

  // Interaction
  const hoveredIdRef = useRef<string | null>(null);
  const dragNodeIdRef = useRef<string | null>(null);
  const isPanningRef = useRef(false);
  const pointerStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });

  // React UI state
  const [selectedNode, setSelectedNode] = useState<SimNode | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [, forceRender] = useState(0);

  // Preload app icon images
  useEffect(() => {
    const map = new Map<string, HTMLImageElement>();
    Object.entries(APP_LOGOS).forEach(([id, src]) => {
      const img = new Image();
      img.src = src;
      map.set(id, img);
    });
    imageMapRef.current = map;
  }, []);

  // Keep theme ref in sync
  useEffect(() => {
    themeRef.current = currentTheme;
  }, [currentTheme]);

  /** Reheat the simulation (wake it up) */
  const reheat = useCallback((energy = 0.5) => {
    alphaRef.current = Math.max(alphaRef.current, energy);
  }, []);

  /* ─── Force simulation tick ──────────────────────────────────────────── */

  const tick = useCallback((cx: number, cy: number) => {
    const nodes = nodesRef.current;
    const alpha = alphaRef.current;
    if (alpha < ALPHA_MIN) return;

    const nodeMap = new Map<string, SimNode>();
    for (const n of nodes) nodeMap.set(n.id, n);

    // 1) Many-body repulsion (all pairs)
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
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
      if (!a || !b) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;

      const isRootHub = a.group === 'root' || b.group === 'root';
      const isHubHub = a.group === 'hub' && b.group === 'hub';
      const targetDist = isRootHub ? SPRING_LENGTH_ROOT_HUB : (isHubHub ? 135 : SPRING_LENGTH_HUB_LEAF);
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
      if (node.id === dragNodeIdRef.current) {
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
    alphaRef.current *= ALPHA_DECAY;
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
    for (const n of nodes) nodeMap.set(n.id, n);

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
      if (!hovId) return false;
      if (id === hovId) return false;
      return !hovNeighbors || !hovNeighbors.has(id);
    };

    /** Helper: is this edge connected to the hovered node? */
    const isEdgeHighlighted = (e: Edge): boolean => {
      if (!hovId) return false;
      return e.source === hovId || e.target === hovId;
    };

    // ── Draw edges ──
    for (const edge of EDGES) {
      const a = nodeMap.get(edge.source);
      const b = nodeMap.get(edge.target);
      if (!a || !b) continue;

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
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.45;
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

      // Solid background circle (keeps logo crisp across dark/light themes)
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Render App Icon Logo
      const img = imageMapRef.current.get(node.id);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius - 1, 0, Math.PI * 2);
        ctx.clip();

        const pad = node.group === 'root' ? 0 : 2;
        const r = node.radius - pad;
        ctx.drawImage(img, node.x - r, node.y - r, r * 2, r * 2);
        ctx.restore();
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
        ctx.font = '700 12.5px Inter, -apple-system, sans-serif';
      } else if (node.group === 'hub') {
        ctx.font = '600 11.5px Inter, -apple-system, sans-serif';
      } else {
        ctx.font = '500 10.5px Inter, -apple-system, sans-serif';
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
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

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

    const loop = () => {
      if (!running) return;

      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const dpr = window.devicePixelRatio || 1;

      tick(w / 2, h / 2);
      draw(ctx, w, h, dpr);

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(animRef.current);
      observer.disconnect();
    };
  }, [tick, draw, reheat]);

  /* ─── Non-passive Wheel Listener (Fixes Page Scrolling) ───────────────── */

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (e: WheelEvent) => {
      // Prevents the browser from scrolling the entire webpage
      e.preventDefault();
      e.stopPropagation();

      const factor = e.deltaY < 0 ? 1.09 : 0.91;
      zoomRef.current = Math.min(2.5, Math.max(0.4, zoomRef.current * factor));
      reheat(0.12);
      forceRender((n) => n + 1);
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
    if (!container) return { x: 0, y: 0 };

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

  const hitTest = useCallback((clientX: number, clientY: number): SimNode | null => {
    const { x, y } = clientToWorld(clientX, clientY);
    const nodes = nodesRef.current;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = x - n.x;
      const dy = y - n.y;
      const hitR = n.radius + 8;
      if (dx * dx + dy * dy <= hitR * hitR) return n;
    }
    return null;
  }, [clientToWorld]);

  /* ─── Pointer handlers ───────────────────────────────────────────────── */

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...panRef.current };

    const hit = hitTest(e.clientX, e.clientY);
    if (hit) {
      dragNodeIdRef.current = hit.id;
      setSelectedNode({ ...hit });
      reheat(0.6);
    } else {
      isPanningRef.current = true;
    }
  }, [hitTest, reheat]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    // Dragging a node
    if (dragNodeIdRef.current) {
      const { x, y } = clientToWorld(e.clientX, e.clientY);
      const node = nodesRef.current.find((n) => n.id === dragNodeIdRef.current);
      if (node) {
        node.x = x;
        node.y = y;
        reheat(0.35);
      }
      return;
    }

    // Panning the canvas
    if (isPanningRef.current) {
      panRef.current = {
        x: panStartRef.current.x + (e.clientX - pointerStartRef.current.x),
        y: panStartRef.current.y + (e.clientY - pointerStartRef.current.y),
      };
      reheat(0.05);
      return;
    }

    // Hover detection
    const hit = hitTest(e.clientX, e.clientY);
    const newId = hit ? hit.id : null;
    if (newId !== hoveredIdRef.current) {
      hoveredIdRef.current = newId;
      setIsHovering(newId !== null);
      reheat(0.15);
    }
  }, [clientToWorld, hitTest, reheat]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* ok */ }
    dragNodeIdRef.current = null;
    isPanningRef.current = false;
    reheat(0.25);
  }, [reheat]);

  /* ─── HUD Controls ──────────────────────────────────────────────────── */

  const handleZoomIn = () => {
    zoomRef.current = Math.min(2.5, zoomRef.current * 1.2);
    reheat(0.15);
    forceRender((n) => n + 1);
  };

  const handleZoomOut = () => {
    zoomRef.current = Math.max(0.4, zoomRef.current / 1.2);
    reheat(0.15);
    forceRender((n) => n + 1);
  };

  const handleResetView = () => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    reheat(0.5);
    forceRender((n) => n + 1);
  };

  /* ─── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="obsidian-graph-wrapper" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className={`obsidian-graph-canvas ${isHovering ? 'hovering' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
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
            {APP_LOGOS[selectedNode.id] && (
              <div className="node-card-thumb-wrap">
                <img
                  src={APP_LOGOS[selectedNode.id]}
                  alt={selectedNode.label}
                  className="node-card-thumb-img"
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
              onClick={() => setSelectedNode(null)}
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
