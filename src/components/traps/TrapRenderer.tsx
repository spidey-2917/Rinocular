import React from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { TrapId } from '../../types/radar';
import { TRAPS_METADATA } from '../../utils/finance';
import { StarkMinimalFooter } from '../StarkMinimalFooter';
import {
  Trap1CollisionRadar,
  Trap2MinimumDue,
  Trap3TrueCostXRay,
  Trap4RbiShield,
} from './Traps1to4';
import {
  Trap5PersonalIou,
  Trap6EscapeWealth,
  Trap7FeeDetector,
  Trap8CreditHealth,
} from './Traps5to8';

interface TrapWorkspaceModalProps {
  activeTrap: TrapId;
  allowedTraps?: TrapId[];
  onSelectTrap: (id: TrapId) => void;
  onClose: () => void;
  onGoHome: () => void;
}

export const TrapContent: React.FC<{ trapId: TrapId }> = ({ trapId }) => {
  switch (trapId) {
    case 1:
      return <Trap1CollisionRadar />;
    case 2:
      return <Trap2MinimumDue />;
    case 3:
      return <Trap3TrueCostXRay />;
    case 4:
      return <Trap4RbiShield />;
    case 5:
      return <Trap5PersonalIou />;
    case 6:
      return <Trap6EscapeWealth />;
    case 7:
      return <Trap7FeeDetector />;
    case 8:
      return <Trap8CreditHealth />;
  }
};

export const TrapWorkspaceView: React.FC<TrapWorkspaceModalProps> = ({
  activeTrap,
  allowedTraps = [1, 2, 3, 4, 5, 6, 7, 8],
  onSelectTrap,
  onClose,
  onGoHome,
}) => {
  const meta = TRAPS_METADATA.find((t) => t.id === activeTrap) || TRAPS_METADATA[0];

  return (
    <div className="flex flex-col min-h-full bg-[#07070a]/95 text-white">
      {/* Top Workspace Control Bar */}
      <div className="sticky top-0 z-30 border-b border-white/10 bg-[#07070a]/90 backdrop-blur-xl px-4 sm:px-8 py-4">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                  Trap {meta.code} · {meta.badge}
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                {meta.counterModule}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap w-full sm:w-auto">
            {allowedTraps.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTrap(id)}
                className={`h-9 sm:h-8 min-w-[38px] sm:min-w-[34px] px-3 sm:px-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  id === activeTrap
                    ? 'bg-white text-black'
                    : 'border border-white/12 bg-white/[0.03] text-white/70 hover:border-white/35 hover:text-white'
                }`}
              >
                {id}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workspace"
              className="ml-auto sm:ml-1 inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/75 hover:bg-white hover:text-black transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Module Body */}
      <div className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-8">
        <p className="text-sm text-white/60 mb-6 max-w-2xl">{meta.tagline}</p>
        <TrapContent trapId={activeTrap} />
      </div>

      {/* Stark Minimal Footer available inside every open tab */}
      <StarkMinimalFooter
        onSelectTrap={(id) => {
          onSelectTrap(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoHome={onGoHome}
      />
    </div>
  );
};
