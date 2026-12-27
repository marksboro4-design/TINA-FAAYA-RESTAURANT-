import { useState } from 'react';

interface FoodPlateVisualProps {
  src?: string;
  alt: string;
  title: string;
  amharic?: string;
  category?: string;
  className?: string;
}

export function FoodPlateVisual({
  src,
  alt,
  title,
  amharic,
  className = '',
}: FoodPlateVisualProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F5E9D6] via-[#E8D5B7] to-[#DCC29B] px-6 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22]"
        viewBox="0 0 180 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="90" cy="60" r="46" stroke="#4A2C20" strokeWidth="1" />
        <circle cx="90" cy="60" r="34" stroke="#C89B3C" strokeWidth="1" strokeDasharray="3 5" />
        <path d="M90 8 L96 18 L90 28 L84 18 Z" stroke="#4A2C20" strokeWidth="0.9" />
        <path d="M90 92 L96 102 L90 112 L84 102 Z" stroke="#4A2C20" strokeWidth="0.9" />
      </svg>

      <div className="relative">
        {amharic && (
          <p className="font-display text-2xl font-semibold text-brown">{amharic}</p>
        )}
        <p className="mt-1 font-display text-lg font-semibold text-foreground/90">{title}</p>
      </div>
    </div>
  );
}
