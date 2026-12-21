import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', compact = false }) => {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center select-none">
      <img
        src={isLight ? '/images/metrix-logo-white.png' : '/images/metrix-logo.png'}
        alt="Metrix Lifestyle — Your First Demand"
        className={`w-auto object-contain block ${
          compact ? 'h-7' : isLight ? 'h-9 sm:h-10' : 'h-9 sm:h-10'
        }`}
      />
    </div>
  );
};
