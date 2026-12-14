import React, { useState } from 'react';
import { Compass } from 'lucide-react';

export interface MediaFallbackImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const MediaFallbackImage: React.FC<MediaFallbackImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#397A35]/15 via-[#F5F7F1] to-[#F2A83A]/15 text-[#193B25] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 text-[#397A35] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#193B25] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
