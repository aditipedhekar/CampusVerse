import React, { useState } from 'react';
import { Landmark } from 'lucide-react';

interface InstitutionalLogoProps {
  src: string;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<InstitutionalLogoProps['size']>, string> = {
  xs: 'w-8 h-8 p-1 rounded-lg',
  sm: 'w-11 h-11 p-1 rounded-xl',
  md: 'w-14 h-14 p-1.5 rounded-xl',
  lg: 'w-20 h-20 p-2 rounded-2xl',
  xl: 'w-28 h-28 p-2.5 rounded-2xl',
};

/**
 * Preserves official VPPCOEVA master and department PNG logos without cropping,
 * stretching, or recoloring. Uses a crisp archival white frame so official crests
 * stay authoritative across both light and dark modes.
 */
export const InstitutionalLogo: React.FC<InstitutionalLogoProps> = ({
  src,
  alt,
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`bg-white border border-[#EAE2D3] dark:border-white/15 flex items-center justify-center shrink-0 overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
    >
      {failed ? (
        <Landmark className="w-1/2 h-1/2 text-[#0B192C]" aria-hidden="true" />
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain select-none"
        />
      )}
    </div>
  );
};
