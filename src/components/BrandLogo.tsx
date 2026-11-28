import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  onClick,
  showWordmark = true,
}) => {
  const iconDim =
    size === 'lg'
      ? 'w-14 h-14 sm:w-20 sm:h-20'
      : size === 'sm'
      ? 'w-6 h-6'
      : 'w-8 h-8';
  const textClass =
    size === 'lg'
      ? 'text-[clamp(48px,10.2vw,172px)] font-bold tracking-[-0.055em] leading-[0.82]'
      : size === 'sm'
      ? 'text-sm font-semibold tracking-tight'
      : 'text-base sm:text-lg font-semibold tracking-tight';

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-3 text-white ${
        onClick ? 'cursor-pointer group text-left' : ''
      }`}
    >
      <img
        src="/rinocular-logo.png"
        alt="Rinocular logo"
        className={`shrink-0 object-contain transition-transform duration-300 ${
          onClick ? 'group-hover:scale-105' : ''
        } ${iconDim}`}
      />
      {showWordmark && <span className={`font-display ${textClass}`}>Rinocular</span>}
    </Wrapper>
  );
};
