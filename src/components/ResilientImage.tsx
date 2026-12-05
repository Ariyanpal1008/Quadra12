import {useEffect, useState} from 'react';
import {BookOpen} from 'lucide-react';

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

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-q12-subtle text-q12-secondary p-6 text-center border border-q12-border ${className}`}
      >
        <BookOpen className="w-7 h-7 mb-2.5 text-q12-accent stroke-[1.5]" aria-hidden="true" />
        <p className="text-sm font-semibold text-q12-ink">{fallbackTitle || 'PCMB Study Visual'}</p>
        <p className="text-xs text-q12-muted mt-1 max-w-xs">{alt}</p>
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
