import { describe, expect, it } from "vitest";
import { buildBouquetLayout } from "../bouquet";
import { formatPaise } from "../format";
import {
  canSend,
  clampStockQty,
  expandRequestStems,
  groupRequestStems,
  previewLabel,
  previewMode,
  priceSummary,
} from "../pricing";
import type { PreviewStem, RequestStem } from "../types";

function stem(overrides: Partial<PreviewStem> & Pick<PreviewStem, "key">): PreviewStem {
  return {
    flowerId: 1,
    name: "Coral peony",
    imageUrl: "/flowers/coral-peony.png",
    role: "focal",
    pricePaise: 6000,
    ...overrides,
  };
}

describe("formatPaise", () => {
  it("uses Indian grouping and the Rs prefix", () => {
    expect(formatPaise(125000)).toBe("Rs 1,250");
    expect(formatPaise(6000)).toBe("Rs 60");
    expect(formatPaise(0)).toBe("Rs 0");
  });

  it("shows paise only when needed", () => {
    expect(formatPaise(125050)).toBe("Rs 1,250.50");
  });
});

describe("pricing", () => {
  it("charges the arranging fee only after the first stem", () => {
    expect(priceSummary([], 20000)).toEqual({
      stemCount: 0,
      subtotalPaise: 0,
      feePaise: 0,
      totalPaise: 0,
    });
    expect(priceSummary([{ pricePaise: 6000, qty: 2 }], 20000)).toEqual({
      stemCount: 2,
      subtotalPaise: 12000,
      feePaise: 20000,
      totalPaise: 32000,
    });
  });

  it("uses Petite for 1 to 2 stems and Classic from 3 stems", () => {
    expect(previewMode(0)).toBe("empty");
    expect(previewMode(1)).toBe("petite");
    expect(previewMode(2)).toBe("petite");
    expect(previewMode(3)).toBe("classic");
    expect(previewLabel(13)).toBe("Classic preview");
  });

  it("checks the shop stem limits", () => {
    expect(canSend(0, 1, 20)).toBe(false);
    expect(canSend(1, 1, 20)).toBe(true);
    expect(canSend(21, 1, 20)).toBe(false);
  });

  it("clamps cart quantities to stock", () => {
    expect(clampStockQty(4, 2)).toBe(2);
    expect(clampStockQty(0, 5)).toBe(0);
    expect(clampStockQty(3, 0)).toBe(0);
  });
});

describe("stem snapshots", () => {
  const requestStems: RequestStem[] = [
    {
      flowerId: 1,
      name: "Coral peony",
      slug: "coral-peony",
      imageUrl: "/flowers/coral-peony.png",
      role: "focal",
      pricePaise: 6000,
      qty: 2,
    },
    {
      flowerId: 2,
      name: "Pink rose",
      slug: "pink-rose",
      imageUrl: "/flowers/pink-rose.png",
      role: "focal",
      pricePaise: 4500,
      qty: 1,
    },
  ];

  it("groups the full stem list by flower", () => {
    expect(groupRequestStems(requestStems)).toEqual([
      {
        flowerId: 1,
        name: "Coral peony",
        imageUrl: "/flowers/coral-peony.png",
        qty: 2,
        unitPricePaise: 6000,
      },
      {
        flowerId: 2,
        name: "Pink rose",
        imageUrl: "/flowers/pink-rose.png",
        qty: 1,
        unitPricePaise: 4500,
      },
    ]);
  });

  it("expands groups into one preview stem per unit", () => {
    const expanded = expandRequestStems(requestStems);
    expect(expanded).toHaveLength(3);
    expect(expanded.map((item) => item.key)).toEqual([
      "flower-1-0",
      "flower-1-1",
      "flower-2-0",
    ]);
  });
});

describe("bouquet layout", () => {
  it("returns an empty layout with no stems", () => {
    expect(buildBouquetLayout([])).toEqual({ mode: "empty", items: [] });
  });

  it("uses Petite for 1 and 2 stems", () => {
    const one = buildBouquetLayout([stem({ key: "a" })]);
    const two = buildBouquetLayout([stem({ key: "a" }), stem({ key: "b" })]);
    expect(one.mode).toBe("petite");
    expect(two.mode).toBe("petite");
    expect(one.items[0].y).toBeGreaterThan(two.items[0].y);
  });

  it("has one visible item for each requested stem", () => {
    const stems = Array.from({ length: 13 }, (_, index) =>
      stem({
        key: `stem-${index}`,
        flowerId: index % 3,
        role: index % 3 === 0 ? "greenery" : index % 3 === 1 ? "filler" : "focal",
      }),
    );
    const layout = buildBouquetLayout(stems);
    expect(layout.mode).toBe("classic");
    expect(layout.items).toHaveLength(13);
    expect(new Set(layout.items.map((item) => item.key)).size).toBe(13);
  });

  it("keeps focal flowers nearer the center than greenery", () => {
    const layout = buildBouquetLayout([
      stem({ key: "g1", role: "greenery", flowerId: 9 }),
      stem({ key: "g2", role: "greenery", flowerId: 9 }),
      stem({ key: "f1", role: "focal", flowerId: 1 }),
      stem({ key: "f2", role: "focal", flowerId: 2 }),
      stem({ key: "g3", role: "greenery", flowerId: 10 }),
      stem({ key: "f3", role: "focal", flowerId: 3 }),
    ]);

    const center = { x: 50, y: 40 };
    const distance = (item: (typeof layout.items)[number]) =>
      Math.hypot(item.x - center.x, item.y - center.y);
    const focalDistances = layout.items.filter((item) => item.role === "focal").map(distance);
    const greeneryDistances = layout.items
      .filter((item) => item.role === "greenery")
      .map(distance);

    expect(Math.max(...focalDistances)).toBeLessThan(Math.min(...greeneryDistances));
  });

  it("is deterministic and gives different angles", () => {
    const stems = Array.from({ length: 6 }, (_, index) => stem({ key: `s${index}` }));
    const first = buildBouquetLayout(stems);
    const second = buildBouquetLayout(stems);
    expect(first).toEqual(second);
    expect(new Set(first.items.map((item) => item.rotation)).size).toBeGreaterThan(1);
  });
});
