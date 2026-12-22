import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  customSrc?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  compact = false,
  customSrc,
}) => {
  const isLight = variant === 'light';
  const defaultSrc = isLight ? '/images/metrix-logo-white.png' : '/images/metrix-logo.png';

  return (
    <div className="inline-flex items-center select-none">
      <img
        src={customSrc || defaultSrc}
        alt="Metrix Lifestyle — Your First Demand"
        className={`w-auto object-contain block ${
          compact ? 'h-7' : isLight ? 'h-9 sm:h-10' : 'h-9 sm:h-10'
        }`}
      />
    </div>
  );
};
