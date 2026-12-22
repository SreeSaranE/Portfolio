import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

const SPRITE_W = 40;
const SPRITE_H = 32;
const MAX_PARTICLES = 24;
const SWAY_PERIOD_SEC = 5.8;

const BONSAI_SPRITE: Array<string> = [
  '........................................',
  '........................................',
  '........................................',
  '................45544...................',
  '..............455443334.................',
  '.............45443333222................',
  '............4433333222211...............',
  '.............22222221111................',
  '...............11cb111..................',
  '.................cba...455444...........',
  '................cbba.4554433344.........',
  '....455444.....cbba.4544333322221.......',
  '..4554433344...cbba.3333322221111.......',
  '.454433332222..cbba..2222211111.........',
  '.433333222211..cbba....11ba11...........',
  '..2222221111...cba....bba...............',
  '...1111111....cbba...bba................',
  '.......bb....cbba..bba..................',
  '........bb..cbba.bba....................',
  '.........bbcbba.ba......................',
  '..........cbbabba.......................',
  '...........cbba.........................',
  '...........ccbba........................',
  '..........cccbbbaa......................',
  '.........cccbbbbaaa.....................',
  '.......ccccbbbbbbbaaaa..................',
  '.....rRRccbbbbbcbbbaaRRr................',
  '...gGRRrrGccbbbaabbaaGgRRrRrG...........',
  '.rrRRggGGrrGGggGGggGGrrGGgRRrrgGgrr.....',
  '..rrrgggGGGgggGGGGgggGGGgggrrrrrrr......',
  '....rrrrrrrrrrrrrrrrrrrrrrrrrrrr........',
  '........................................',
];

const BONSAI_PALETTE = new Map<string, string>([
  ['1', '#133325'],
  ['2', '#1b4d3e'],
  ['3', '#2d6a4f'],
  ['4', '#40916c'],
  ['5', '#74c69d'],
  ['a', '#3e2723'],
  ['b', '#5d4037'],
  ['c', '#795548'],
  ['g', '#2d6a4f'],
  ['G', '#52b788'],
  ['r', '#6b7280'],
  ['R', '#9ca3af'],
]);

const NEEDLE_COLORS: Array<string> = ['#40916c', '#2d6a4f', '#74c69d', '#52b788'];

interface NeedleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  color: string;
  size: number;
  life: number;
}

function drawBonsai(
  ctx: CanvasRenderingContext2D,
  rowOffsetFn: ((y: number) => number) | null,
): void {
  ctx.clearRect(0, 0, SPRITE_W, SPRITE_H);
  for (let y = 0; y < BONSAI_SPRITE.length; y++) {
    const row = BONSAI_SPRITE[y];
    const dx = rowOffsetFn ? rowOffsetFn(y) : 0;
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') {
        continue;
      }
      const color = BONSAI_PALETTE.get(ch);
      if (!color) {
        continue;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x + dx, y, 1, 1);
    }
  }
}

function isRowShifted(y: number, absCycle: number): boolean {
  return y <= 6 || (y <= 12 && absCycle > 0.88);
}

function PixelBonsai() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Array<NeedleParticle>>([]);
  const startLoopRef = useRef<() => void>(() => {});
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = reducedMq.matches;

    let rafId = 0;
    const startTime = performance.now();

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const t = (now - startTime) / 1000;
      const reduced = reducedMotionRef.current;

      const swayCycle = reduced ? 0 : Math.sin(t * ((Math.PI * 2) / SWAY_PERIOD_SEC));
      const absCycle = Math.abs(swayCycle);
      let shiftTop = 0;
      if (swayCycle > 0.72) {
        shiftTop = 1;
      } else if (swayCycle < -0.72) {
        shiftTop = -1;
      }

      drawBonsai(
        ctx,
        shiftTop === 0 ? null : (y) => (isRowShifted(y, absCycle) ? shiftTop : 0),
      );

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 4.5 + p.phase) * 0.065;
        p.y += p.vy;
        if (p.y > 26.5) {
          p.life -= 0.05;
        }
        if (p.life <= 0 || p.y > 30.5) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, 1);
      }
      ctx.globalAlpha = 1;

      if (!document.hidden && (!reduced || particles.length > 0)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    startLoopRef.current = startLoop;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        stopLoop();
        particlesRef.current = [];
        drawBonsai(ctx, null);
      } else {
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reducedMotionRef.current || particlesRef.current.length > 0) {
        startLoop();
      }
    };

    drawBonsai(ctx, null);
    if (!reducedMotionRef.current && !document.hidden) {
      startLoop();
    }

    reducedMq.addEventListener('change', handleMotionChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      startLoopRef.current = () => {};
      reducedMq.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const spawnNeedles = () => {
    if (reducedMotionRef.current) {
      return;
    }

    const particles = particlesRef.current;
    const count = 4 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push({
        x: 3 + Math.random() * 31,
        y: 5 + Math.random() * 9,
        vx: (Math.random() - 0.5) * 0.16,
        vy: 0.08 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        color: NEEDLE_COLORS[Math.floor(Math.random() * NEEDLE_COLORS.length)],
        size: Math.random() > 0.55 ? 2 : 1,
        life: 1,
      });
    }
    startLoopRef.current();
  };

  const handlePointerEnter = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') {
      spawnNeedles();
    }
  };

  return (
    <button
      type="button"
      className="hero-bonsai"
      onClick={spawnNeedles}
      onPointerEnter={handlePointerEnter}
      aria-label="Pixel bonsai tree. Activate to rustle leaves."
    >
      <canvas
        ref={canvasRef}
        width={SPRITE_W}
        height={SPRITE_H}
        className="hero-bonsai-canvas"
        aria-hidden="true"
      />
    </button>
  );
}

export default PixelBonsai;
