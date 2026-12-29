import type { RequestStem } from "./types";

export type PreviewMode = "empty" | "petite" | "classic";

export function previewMode(stemCount: number): PreviewMode {
  if (stemCount <= 0) return "empty";
  if (stemCount <= 2) return "petite";
  return "classic";
}

export function previewLabel(stemCount: number): string {
  const mode = previewMode(stemCount);
  if (mode === "empty") return "Empty preview";
  if (mode === "petite") return "Petite preview";
  return "Classic preview";
}

export type PricedLine = {
  pricePaise: number;
  qty: number;
};

export type PriceSummary = {
  stemCount: number;
  subtotalPaise: number;
  feePaise: number;
  totalPaise: number;
};

export function priceSummary(lines: PricedLine[], arrangingFeePaise: number): PriceSummary {
  const stemCount = lines.reduce((sum, line) => sum + Math.max(0, line.qty), 0);
  const subtotalPaise = lines.reduce(
    (sum, line) => sum + Math.max(0, line.pricePaise) * Math.max(0, line.qty),
    0,
  );
  const feePaise = stemCount > 0 ? Math.max(0, arrangingFeePaise) : 0;

  return {
    stemCount,
    subtotalPaise,
    feePaise,
    totalPaise: subtotalPaise + feePaise,
  };
}

export function canSend(count: number, minStems: number, maxStems: number): boolean {
  return count >= minStems && count <= maxStems;
}

export function clampStockQty(desiredQty: number, stock: number): number {
  return Math.max(0, Math.min(desiredQty, stock));
}

export type StemGroup = {
  flowerId: number;
  name: string;
  imageUrl: string;
  qty: number;
  unitPricePaise: number;
};

export function groupRequestStems(stems: RequestStem[]): StemGroup[] {
  const groups = new Map<number, StemGroup>();

  for (const stem of stems) {
    const existing = groups.get(stem.flowerId);
    if (existing) {
      existing.qty += stem.qty;
    } else {
      groups.set(stem.flowerId, {
        flowerId: stem.flowerId,
        name: stem.name,
        imageUrl: stem.imageUrl,
        qty: stem.qty,
        unitPricePaise: stem.pricePaise,
      });
    }
  }

  return Array.from(groups.values());
}

export function expandRequestStems(stems: RequestStem[]) {
  return stems.flatMap((stem) =>
    Array.from({ length: stem.qty }, (_, index) => ({
      key: `flower-${stem.flowerId}-${index}`,
      flowerId: stem.flowerId,
      name: stem.name,
      imageUrl: stem.imageUrl,
      role: stem.role,
      pricePaise: stem.pricePaise,
    })),
  );
}
