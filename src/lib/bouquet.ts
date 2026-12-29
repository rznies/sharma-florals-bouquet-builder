import { previewMode } from "./pricing";
import type { FlowerRole, PreviewStem } from "./types";

export type PlacedStem = PreviewStem & {
  x: number;
  y: number;
  width: number;
  rotation: number;
  scale: number;
  flip: boolean;
  z: number;
};

export type BouquetLayout = {
  mode: "empty" | "petite" | "classic";
  items: PlacedStem[];
};

export const FLOWER_ROLE_LABEL: Record<FlowerRole, string> = {
  focal: "Focal flower",
  filler: "Filler",
  greenery: "Greenery",
};

const GOLDEN_ANGLE = 2.399963229728653;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seeded(value: string, min: number, max: number): number {
  const unit = (hashString(value) % 10_000) / 10_000;
  return min + unit * (max - min);
}

type Slot = {
  x: number;
  y: number;
  radius: number;
};

function buildSlots(count: number): Slot[] {
  const spread = count <= 4 ? 0.68 : count <= 7 ? 0.82 : count <= 12 ? 0.94 : 1;
  const slots: Slot[] = [];

  for (let index = 0; index < count; index += 1) {
    const radius = Math.sqrt((index + 0.5) / count);
    const angle = index * GOLDEN_ANGLE + 0.35;
    slots.push({
      x: 50 + Math.cos(angle) * radius * 29 * spread,
      y: 40 + Math.sin(angle) * radius * 17.5 * spread,
      radius: radius * spread,
    });
  }

  return slots;
}

function baseWidth(role: FlowerRole, count: number): number {
  const scale =
    count <= 2 ? 1.03 : count <= 5 ? 1.05 : count <= 9 ? 0.96 : count <= 14 ? 0.88 : 0.8;
  const roleWidth = role === "focal" ? 41 : role === "filler" ? 29 : 32;
  return roleWidth * scale;
}

export function buildBouquetLayout(stems: PreviewStem[]): BouquetLayout {
  const mode = previewMode(stems.length);
  if (mode === "empty") {
    return { mode: "empty", items: [] };
  }

  if (mode === "petite") {
    const fixed =
      stems.length === 1
        ? [{ x: 50, y: 40 }]
        : [
            { x: 46.5, y: 32 },
            { x: 54, y: 52 },
          ];

    return {
      mode: "petite",
      items: stems.map((stem, index) => {
        const seed = `${stem.flowerId}:${stem.key}`;
        const spot = fixed[index];
        const rotation = seeded(`rot:${seed}`, -11, 11) + (index === 0 ? -3 : 5);
        return {
          ...stem,
          x: spot.x + seeded(`x:${seed}`, -1.4, 1.4),
          y: spot.y + seeded(`y:${seed}`, -1.4, 1.4),
          width: baseWidth(stem.role, stems.length) * (stems.length === 1 ? 1.04 : 1),
          rotation,
          scale: 1 + seeded(`scale:${seed}`, -0.03, 0.04),
          flip: hashString(`flip:${seed}`) % 2 === 0,
          z: 30 + index * 4,
        };
      }),
    };
  }

  const slots = buildSlots(stems.length);
  const available = new Set(slots.map((_, index) => index));
  const maxRadius = Math.max(...slots.map((slot) => slot.radius));

  function takeSlot(role: FlowerRole): number {
    let bestIndex = -1;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const index of available) {
      const radius = slots[index].radius;
      const score =
        role === "focal"
          ? radius
          : role === "greenery"
            ? -radius
            : Math.abs(radius - maxRadius * 0.68);

      if (score < bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    }

    available.delete(bestIndex);
    return bestIndex;
  }

  const order: Record<FlowerRole, number> = { greenery: 0, filler: 1, focal: 2 };
  const grouped = [...stems].sort((a, b) => order[a.role] - order[b.role] || 0);
  const assignments = new Map<string, number>();

  for (const stem of grouped) {
    assignments.set(stem.key, takeSlot(stem.role));
  }

  return {
    mode: "classic",
    items: stems.map((stem) => {
      const slot = slots[assignments.get(stem.key) ?? 0];
      const seed = `${stem.flowerId}:${stem.key}`;
      const rotation = seeded(`rot:${seed}`, -17, 17);
      const roleLift = stem.role === "focal" ? 18 : stem.role === "filler" ? 12 : 8;

      return {
        ...stem,
        x: slot.x,
        y: slot.y,
        width: baseWidth(stem.role, stems.length),
        rotation,
        scale: 1 + seeded(`scale:${seed}`, -0.04, 0.04),
        flip: hashString(`flip:${seed}`) % 2 === 0,
        z: 10 + Math.round(slot.y * 2) + roleLift,
      };
    }),
  };
}
