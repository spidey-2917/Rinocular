import React, { useEffect, useRef } from 'react';

const ObsidianBlobCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const t = (now - start) * 0.00055;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Deep pure-black backdrop
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5 + Math.sin(t * 0.9) * 8;
      const cy = h * 0.44 + Math.cos(t * 0.7) * 8;
      const baseR = Math.min(w, h) * 0.34;

      // Ambient iridescent rim halos behind the obsidian sphere (amber, violet, faint cyan)
      const halos = [
        {
          x: cx - baseR * 0.42 + Math.cos(t * 1.1) * 18,
          y: cy - baseR * 0.32 + Math.sin(t * 0.8) * 16,
          r: baseR * 1.15,
          color: 'rgba(245, 158, 11, 0.28)', // warm amber rim
        },
        {
          x: cx + baseR * 0.45 + Math.sin(t * 1.3) * 20,
          y: cy + baseR * 0.22 + Math.cos(t * 0.9) * 16,
          r: baseR * 1.2,
          color: 'rgba(109, 40, 217, 0.32)', // violet/indigo rim
        },
        {
          x: cx + Math.cos(t * 0.6) * 24,
          y: cy - baseR * 0.48 + Math.sin(t * 1.0) * 14,
          r: baseR * 0.95,
          color: 'rgba(56, 189, 248, 0.16)', // faint cyan highlight
        },
      ];

      for (const halo of halos) {
        const g = ctx.createRadialGradient(halo.x, halo.y, 0, halo.x, halo.y, halo.r);
        g.addColorStop(0, halo.color);
        g.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(halo.x, halo.y, halo.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smoothly undulating organic obsidian liquid-mercury silhouette
      const points = 72;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const wobble =
          Math.sin(angle * 3 + t * 2.1) * (baseR * 0.085) +
          Math.cos(angle * 5 - t * 1.6) * (baseR * 0.045) +
          Math.sin(angle * 2 + t * 1.1) * (baseR * 0.06);
        const r = baseR + wobble;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Core dark obsidian shading
      const bodyGrad = ctx.createRadialGradient(
        cx - baseR * 0.25,
        cy - baseR * 0.25,
        baseR * 0.12,
        cx,
        cy,
        baseR * 1.18
      );
      bodyGrad.addColorStop(0, '#1e2028');
      bodyGrad.addColorStop(0.45, '#0b0b0f');
      bodyGrad.addColorStop(0.82, '#040406');
      bodyGrad.addColorStop(1, '#18181f');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Iridescent liquid rim stroke + internal specular sheen clipped inside blob
      ctx.clip();

      const rimAmber = ctx.createRadialGradient(
        cx - baseR * 0.72 + Math.sin(t) * 14,
        cy - baseR * 0.45,
        baseR * 0.05,
        cx - baseR * 0.4,
        cy - baseR * 0.2,
        baseR * 0.95
      );
      rimAmber.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
      rimAmber.addColorStop(0.45, 'rgba(245, 158, 11, 0.12)');
      rimAmber.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rimAmber;
      ctx.fillRect(0, 0, w, h);

      const rimViolet = ctx.createRadialGradient(
        cx + baseR * 0.72 + Math.cos(t * 1.2) * 14,
        cy + baseR * 0.45,
        baseR * 0.05,
        cx + baseR * 0.35,
        cy + baseR * 0.2,
        baseR * 0.95
      );
      rimViolet.addColorStop(0, 'rgba(139, 92, 246, 0.55)');
      rimViolet.addColorStop(0.5, 'rgba(34, 211, 238, 0.14)');
      rimViolet.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rimViolet;
      ctx.fillRect(0, 0, w, h);

      // Subtle liquid mercury specular band
      const specGrad = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
      specGrad.addColorStop(0, 'rgba(255,255,255,0)');
      specGrad.addColorStop(0.48, 'rgba(255,255,255,0.08)');
      specGrad.addColorStop(0.52, 'rgba(255,255,255,0.16)');
      specGrad.addColorStop(0.6, 'rgba(255,255,255,0)');
      ctx.fillStyle = specGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
      const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      draw(start);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    rafId = requestAnimationFrame(draw);
    };

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      draw(start);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />;
};

export const GuardNetUpcoming: React.FC = () => {
  return (
    <section className="relative w-full bg-transparent py-14 sm:py-20 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-[1400px]">
        {/* Section Heading matching GuardNet Benefits */}
        <h2 className="font-display text-center text-4xl sm:text-5xl md:text-6xl font-light tracking-[-0.04em] text-white mb-12 sm:mb-20">
          Upcoming Features
        </h2>

        {/* Exact 3-Column GuardNet Benefits Grid on neutral-950 (#0a0a0a) with gradient hover lift */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {/* Card 1 (Left — Automating the 8 Core Tabs) */}
          <div className="radar-tab-card border-0 relative min-h-[400px] sm:min-h-[480px] rounded-2xl overflow-hidden bg-[#0a0a0a] p-7 sm:p-9 flex flex-col">
            <div
              className="pointer-events-none absolute -left-[220px] top-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full bg-[#1e3a8a] blur-3xl opacity-40"
              aria-hidden="true"
            />
            <h3 className="relative z-10 font-display text-2xl sm:text-[27px] font-light leading-tight tracking-[-0.02em] text-white">
              1. Automating the 8 Core Tabs
            </h3>

            <ul className="relative z-10 my-auto pt-4 space-y-3.5 text-[14.5px] sm:text-[15.5px] font-light leading-relaxed text-white/80">
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">RBI Bank Sync:</strong> Auto-fills
                  income, rent, and loans with one-tap consent.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">Smart Bill Parser:</strong> Auto-reads
                  PDF statements for dues, APRs, and hidden GST.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">48h Live Alerts:</strong> WhatsApp nudges
                  before bill collisions, statement dates, and IOUs.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">Live RBI Whitelist:</strong> Auto-updates
                  scam app detection in real time.
                </span>
              </li>
            </ul>
          </div>

          {/* Card 2 (Center — Fluid 3D Obsidian Liquid-Mercury Animation + Bottom Title) */}
          <div className="radar-tab-card border-0 relative min-h-[400px] sm:min-h-[480px] rounded-2xl overflow-hidden bg-[#0a0a0a] flex flex-col justify-end">
            <div className="absolute inset-0">
              <ObsidianBlobCanvas />
              {/* Seamless bottom gradient fade into neutral-950 */}
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 to-transparent" />
            </div>

            <div className="relative z-10 p-7 sm:p-9">
              <h3 className="font-display text-2xl sm:text-[28px] font-light leading-tight tracking-[-0.02em] text-white">
                Adding the Inflation Engine
              </h3>
            </div>
          </div>

          {/* Card 3 (Right — Restoring the 3 Deferred Tabs) */}
          <div className="radar-tab-card border-0 relative min-h-[400px] sm:min-h-[480px] rounded-2xl overflow-hidden bg-[#0a0a0a] p-7 sm:p-9 flex flex-col">
            <div
              className="pointer-events-none absolute -top-28 -right-28 w-[224px] h-[224px] rounded-full bg-[#1e3a8a] blur-3xl opacity-40"
              aria-hidden="true"
            />
            <h3 className="relative z-10 font-display text-2xl sm:text-[27px] font-light leading-tight tracking-[-0.02em] text-white">
              2. Restoring the 3 Deferred Tabs
            </h3>

            <ul className="relative z-10 my-auto pt-4 space-y-5 text-[14.5px] sm:text-[15.5px] font-light leading-relaxed text-white/80">
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">UPI AutoPay Radar:</strong>{' '}
                  Flags forgotten subscriptions 24h before auto-debit.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">
                    Micro-Spend Leak Detector:
                  </strong>{' '}
                  Catches silent ₹200–₹400 daily UPI and delivery leaks.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/65 shrink-0" />
                <span>
                  <strong className="font-medium text-white">Live CIBIL Sync:</strong>{' '}
                  Real-time credit score, active loans, and hard inquiry tracking.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
