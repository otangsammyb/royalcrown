import { Scissors } from 'lucide-react';
import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#18181C] text-[#9E978B] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 border border-[#2E2E35] flex items-center justify-center mb-3 text-[#C59B43]">
          <Scissors className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-display text-lg text-[#F4F1EA] tracking-tight">
          {fallbackTitle || 'RoyalCrown Plate'}
        </span>
        <span className="text-xs text-[#7E786E] mt-1">Archival Grooming Portrait</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
