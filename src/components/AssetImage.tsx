"use client";

import { useEffect, useState, type CSSProperties } from "react";

type AssetImageProps = {
  src: string;
  fallback: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

export function AssetImage({ src, fallback, alt, className, style }: AssetImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    // These images mix local static files, uploaded data URLs, and fallbacks.
    // The plain img element keeps all three paths simple.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed ? fallback : src}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

export function flowerFallback(role: "focal" | "filler" | "greenery"): string {
  return `/fallback/flowers/${role}.svg`;
}
