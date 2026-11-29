import React from 'react';
import { Home } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useRadar } from '../context/RadarContext';
import { BrandLogo } from './BrandLogo';

interface StarkMinimalFooterProps {
  onSelectTrap?: (trapId: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => void;
  onGoHome?: () => void;
}

export const StarkMinimalFooter: React.FC<StarkMinimalFooterProps> = ({ onGoHome }) => {
  const navigate = useNavigate();
  const { session } = useRadar();

  const handleBrandClick = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGoHomePage = () => {
    navigate(session.signedIn ? '/app' : '/auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full bg-[#000000] text-white border-t border-white/[0.06] overflow-hidden">
      {/* Top animated multi-layer dot-matrix telemetry band (Stark Minimal Footer) */}
      <div className="stark-dot-band w-full" aria-hidden="true">
        <div className="stark-dot-track">
          <div className="w-1/2 h-full relative">
            <div className="absolute inset-0 stark-dot-layer-1" />
            <div className="absolute inset-0 stark-dot-layer-2" />
            <div className="absolute inset-0 stark-dot-layer-3" />
          </div>
          <div className="w-1/2 h-full relative">
            <div className="absolute inset-0 stark-dot-layer-1" />
            <div className="absolute inset-0 stark-dot-layer-2" />
            <div className="absolute inset-0 stark-dot-layer-3" />
          </div>
        </div>
      </div>

      {/* Main container — Clean hook lines + Oversized Brand Name + Go to Home Page option */}
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-12 pb-12 pt-4">
        {/* 4 Editorial Hook Lines */}
        <div className="max-w-[920px] space-y-4">
          <h2 className="font-display font-extralight text-[clamp(28px,3.1vw,50px)] leading-[1.08] tracking-[-0.03em] text-white/95">
            Stop guessing what’s actually yours to spend.
          </h2>
          <div className="space-y-2 text-sm sm:text-base font-light leading-relaxed text-white/70 max-w-[780px]">
            <p>See colliding Pay Later bills, sneaky rent &amp; course fees, and CIBIL risks in one glance.</p>
            <p>
              Lock in your essentials, pay back friends on time, and flip dead EMIs straight into
              your emergency fund.
            </p>
          </div>
          <p className="font-display text-base sm:text-lg font-medium tracking-tight text-white/90">
            Zero spreadsheets. Zero noise.
          </p>
        </div>

        {/* Oversized Brand Row + Go to Home Page option beside it */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/[0.06] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <BrandLogo size="lg" onClick={handleBrandClick} />

          <button
            type="button"
            onClick={handleGoHomePage}
            className="self-start lg:self-end inline-flex items-center gap-3 rounded-2xl border border-white/25 bg-white/[0.06] backdrop-blur-md px-8 py-4 sm:px-10 sm:py-5 text-base sm:text-lg font-semibold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_40px_rgba(0,0,0,0.45)] hover:bg-white hover:text-black hover:border-white transition-all duration-200 cursor-pointer shrink-0"
          >
            <Home className="w-5 h-5" />
            Go to Home Page
          </button>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] leading-relaxed text-white/40">
          <p className="max-w-3xl">
            Disclaimer: Rinocular provides educational &amp; budgeting estimates only. Always verify exact APR, processing fees, and repayment terms on your lender&apos;s official Key Fact Statement (KFS) or sachet.rbi.org.in.
          </p>
          <div className="flex items-center gap-4 shrink-0 text-white/55">
            <Link to="/privacy" className="hover:text-white underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white underline-offset-4 hover:underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
