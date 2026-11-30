import { useState } from 'react';
import { Gem } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SmartImage({ src, alt, className = '' }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EDE2] to-[#E6DEC8] text-[#6B5A34] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="h-7 w-7 opacity-60 mb-2" strokeWidth={1.3} />
        <span className="px-4 text-center text-xs font-medium tracking-wide line-clamp-2">
          {alt}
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
      loading="lazy"
    />
  );
}
