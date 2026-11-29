import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface InfoHintProps {
  /** Plain-English 1-line description shown on hover/focus/click */
  text: string;
  /** Accessible label for screen readers */
  label?: string;
}

/**
 * Compact [i] badge styled for dark frosted-glass cards that reveals a viewport-clamped
 * frosted tooltip via React portal so ancestor backdrop-filters or cards never clip it.
 */
export const InfoHint: React.FC<InfoHintProps> = ({ text, label }) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'top' | 'bottom' }>({
    top: 0,
    left: 0,
    placement: 'top',
  });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const tooltipId = useId();

  const updatePosition = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tooltipWidth = 256; // matches w-64
    const margin = 12;
    const estimatedHeight = 76;

    const rawLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
    const clampedLeft = Math.max(
      margin,
      Math.min(window.innerWidth - tooltipWidth - margin, rawLeft)
    );

    const hasRoomAbove = rect.top > estimatedHeight + 14;
    const placement: 'top' | 'bottom' = hasRoomAbove ? 'top' : 'bottom';
    const top = placement === 'top' ? rect.top - 8 : rect.bottom + 8;

    setCoords({ top, left: clampedLeft, placement });
  }, []);

  const show = useCallback(() => {
    updatePosition();
    setOpen(true);
  }, [updatePosition]);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleReposition = () => updatePosition();
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open, updatePosition]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label ? `Info: ${label}` : 'Field information'}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (open) {
            hide();
          } else {
            show();
          }
        }}
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/[0.08] text-[10px] font-semibold leading-none text-white/75 transition-all hover:border-white hover:bg-white hover:text-black focus:border-white focus:bg-white focus:text-black focus:outline-none cursor-help"
      >
        i
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: 256,
              transform: coords.placement === 'top' ? 'translateY(-100%)' : 'translateY(0)',
              zIndex: 9999,
            }}
            className="pointer-events-none rounded-xl border border-white/25 bg-[#12141b]/95 backdrop-blur-xl px-3 py-2.5 text-[11px] leading-relaxed text-white/90 shadow-[0_16px_40px_rgba(0,0,0,0.75)]"
          >
            {label && (
              <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55">
                {label}
              </div>
            )}
            <div>{text}</div>
          </div>,
          document.body
        )}
    </>
  );
};

interface FieldLabelProps {
  label: string;
  hint: string;
  className?: string;
  htmlFor?: string;
}

/** Standard input label with inline [i] tooltip badge */
export const FieldLabel: React.FC<FieldLabelProps> = ({
  label,
  hint,
  className = 'mb-1',
  htmlFor,
}) => (
  <label htmlFor={htmlFor} className={`flex items-center gap-1.5 text-[11px] text-white/60 ${className}`}>
    <span>{label}</span>
    <InfoHint label={label} text={hint} />
  </label>
);
