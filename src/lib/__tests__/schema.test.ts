import { describe, expect, it } from "vitest";
import { flowerCreateSchema, flowerUpdateSchema } from "../schemas";

describe("flower schemas", () => {
  it("defaults active to true only on create", () => {
    const created = flowerCreateSchema.parse({
      name: "White lily",
      pricePaise: 5000,
      stock: 8,
      imageUrl: "/flowers/white-lily.webp",
      role: "focal",
    });
    expect(created.active).toBe(true);

    const patched = flowerUpdateSchema.parse({ name: "New name" });
    expect(patched).toEqual({ name: "New name" });
    expect("active" in patched).toBe(false);
    expect("stock" in patched).toBe(false);
  });

  it("rejects an empty update", () => {
    expect(flowerUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("requires expectedStock when stock changes", () => {
    expect(flowerUpdateSchema.safeParse({ stock: 4 }).success).toBe(false);
    expect(flowerUpdateSchema.safeParse({ expectedStock: 5 }).success).toBe(false);
    expect(flowerUpdateSchema.parse({ stock: 4, expectedStock: 5 })).toEqual({
      stock: 4,
      expectedStock: 5,
    });
  });
});
