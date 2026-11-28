import React, { useEffect, useRef } from 'react';

const CURRENCY_GLYPHS = ['₹', '₹', '$', '£', '€'];
const CELL_W = 14;
const CELL_H = 18;
const FRAME_INTERVAL_MS = 38; // ~26fps

interface ColumnSpec {
  speedPx: number;
  startOffsetPx: number;
  streamsPerCol: 1 | 2;
  streamOffset: number;
}

function hashSeed(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Top-to-bottom falling currency-matrix canvas for /app without wave cloud clusters.
 */
export const CurrencyMatrixBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastDraw = 0;
    let startTime = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let cols = 0;
    let rows = 0;
    let wrapH = 0;
    let columnSpecs: ColumnSpec[] = [];

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / CELL_W) + 1;
      rows = Math.ceil(height / CELL_H) + 2;
      wrapH = rows * CELL_H;

      columnSpecs = Array.from({ length: cols }, (_, c) => {
        const s1 = hashSeed(c + 1);
        const s2 = hashSeed(c * 3 + 17);
        const s3 = hashSeed(c * 7 + 41);
        return {
          speedPx: 30 + s1 * 46, // 30-76 px/s
          startOffsetPx: s2 * wrapH,
          streamsPerCol: s3 > 0.55 ? 2 : 1,
          streamOffset: hashSeed(c * 11 + 5),
        };
      });
    };

    const renderFrame = (elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let c = 0; c < cols; c++) {
        const spec = columnSpecs[c];
        const x = c * CELL_W + CELL_W * 0.5;
        const scrollPx = spec.startOffsetPx + elapsedSec * spec.speedPx;

        const dx = (x - width * 0.5) / (width * 0.45);

        for (let r = 0; r < rows; r++) {
          const rawY = (r * CELL_H + scrollPx) % wrapH;
          const y = rawY - CELL_H;
          if (y < -CELL_H || y > height + CELL_H) continue;

          const dy = (y - height * 0.16) / (height * 0.35);
          const titleMask = Math.min(1, Math.max(0.28, (dx * dx + dy * dy) * 0.95));

          const normalizedPos = (r / rows + spec.streamOffset) % 1;
          const streamPos =
            spec.streamsPerCol === 2 ? (normalizedPos * 2) % 1 : normalizedPos;

          if (streamPos > 0.72 && streamPos < 0.97) {
            const idx = Math.abs((c * 7 + r * 13) % CURRENCY_GLYPHS.length);
            const intensity = (streamPos - 0.72) / 0.25;
            const alpha = Math.min(0.46, (0.14 + intensity * 0.32)) * titleMask;
            ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
            ctx.fillText(CURRENCY_GLYPHS[idx], x, y);
          } else if (streamPos > 0.44 && streamPos <= 0.72) {
            const intensity = (streamPos - 0.44) / 0.28;
            const alpha = (0.055 + intensity * 0.11) * titleMask;
            ctx.fillStyle = `rgba(203, 213, 225, ${alpha.toFixed(3)})`;
            ctx.fillText('/', x, y);
          } else {
            const alpha = 0.045 * titleMask;
            ctx.fillStyle = `rgba(203, 213, 225, ${alpha.toFixed(3)})`;
            ctx.fillText('/', x, y);
          }
        }
      }
    };

    buildGrid();
    window.addEventListener('resize', buildGrid);

    if (prefersReducedMotion) {
      renderFrame(0);
      return () => {
        window.removeEventListener('resize', buildGrid);
      };
    }

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (now - lastDraw < FRAME_INTERVAL_MS) return;
      lastDraw = now;
      if (!startTime) startTime = now;
      renderFrame((now - startTime) * 0.001);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', buildGrid);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 w-full h-full"
      aria-hidden="true"
    />
  );
};
