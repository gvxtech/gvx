import { useState } from 'react';
import { resolvePublicAsset } from '../types/navigation';

interface LogoMarkProps {
  size?: 'header' | 'footer';
  className?: string;
}

export function LogoMark({ size = 'header', className = '' }: LogoMarkProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`gvx-logo-simple inline-flex items-center font-display text-lg font-bold tracking-[-0.03em] text-[#0A2463] dark:text-[#E2E8F0] whitespace-nowrap shrink-0 select-none ${className}`}
      >
        GVX <span className="ml-1 gvx-gradient-text">TECH</span>
      </span>
    );
  }

  const heightClass = size === 'footer' ? 'h-12 sm:h-14' : 'h-9 sm:h-10';

  return (
    <span className={`gvx-logo-simple inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src={resolvePublicAsset('assets/gvx-logo-light-theme.png')}
        alt="GVX TECH — Ideas Into Digital Reality"
        onError={() => setImgError(true)}
        className={`${heightClass} w-auto object-contain bg-transparent select-none shrink-0 dark:hidden`}
        draggable={false}
      />
      <img
        src={resolvePublicAsset('assets/gvx-logo-dark-theme.png')}
        alt="GVX TECH — Ideas Into Digital Reality"
        onError={() => setImgError(true)}
        className={`${heightClass} w-auto object-contain bg-transparent select-none shrink-0 hidden dark:block`}
        draggable={false}
      />
    </span>
  );
}
