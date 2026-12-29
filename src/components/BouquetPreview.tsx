"use client";

import { buildBouquetLayout } from "@/lib/bouquet";
import type { PreviewStem, Wrap } from "@/lib/types";
import { AssetImage, flowerFallback } from "./AssetImage";

type BouquetPreviewProps = {
  stems: PreviewStem[];
  wrap: Wrap | null;
  variant?: "main" | "mini";
  emptyHint?: boolean;
  className?: string;
};

export function BouquetPreview({
  stems,
  wrap,
  variant = "main",
  emptyHint = false,
  className = "",
}: BouquetPreviewProps) {
  const layout = buildBouquetLayout(stems);
  const small = layout.mode === "petite";
  const styleVars = {
    "--wrap-front-h": small ? "62%" : "66%",
    "--wrap-back-h": small ? "43%" : "47%",
    "--wrap-front-scale": small ? "1.28" : "1.2",
    "--wrap-back-scale": small ? "1.14" : "1.12",
  } as React.CSSProperties;

  return (
    <div
      className={`bouquet-stage ${variant === "mini" ? "bouquet-stage--mini" : ""} ${className}`}
      style={styleVars}
      aria-label={
        stems.length === 0
          ? "Empty bouquet preview"
          : `Bouquet preview with ${stems.length} ${stems.length === 1 ? "stem" : "stems"}`
      }
      role="img"
    >
      <div className="bouquet-halo" />
      <div className="bouquet-ground-shadow" />

      {wrap ? (
        <AssetImage
          src={wrap.backImage}
          fallback="/fallback/wrap-back.svg"
          alt=""
          className="bouquet-wrap-layer bouquet-wrap-back"
        />
      ) : null}

      {layout.items.map((item) => (
        <div
          key={item.key}
          className="bouquet-item"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: `${item.width}%`,
            zIndex: item.z,
            transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale}) scaleX(${item.flip ? -1 : 1})`,
          }}
        >
          <AssetImage
            src={item.imageUrl}
            fallback={flowerFallback(item.role)}
            alt={item.name}
          />
        </div>
      ))}

      {wrap ? (
        <AssetImage
          src={wrap.frontImage}
          fallback="/fallback/wrap-front.svg"
          alt=""
          className="bouquet-wrap-layer bouquet-wrap-front"
        />
      ) : null}

      {emptyHint && stems.length === 0 ? (
        <p className="bouquet-empty-hint">Tap a flower below to start your bouquet</p>
      ) : null}
    </div>
  );
}
