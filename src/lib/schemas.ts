import { z } from "zod";

export const FLOWER_ROLES = ["focal", "filler", "greenery"] as const;

const imageRef = z
  .string()
  .trim()
  .min(1, "Add a photo for this flower.")
  .max(2_600_000, "The photo is too large. Use a file below 1.5 MB.")
  .refine(
    (value) =>
      /^\/(?!\/)[A-Za-z0-9/_-]+\.(png|webp|jpe?g)$/i.test(value) ||
      value.startsWith("data:image/png;base64,") ||
      value.startsWith("data:image/webp;base64,") ||
      value.startsWith("data:image/jpeg;base64,"),
    "Use a PNG, WebP, or JPG photo.",
  );

export const createRequestSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Add your name so the florist knows who called.")
    .max(80, "Keep your name below 80 characters."),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => /^[6-9]\d{9}$/.test(value), "Enter a valid 10-digit mobile number."),
  cardMessage: z
    .string()
    .trim()
    .max(180, "Keep the card message below 180 characters.")
    .default(""),
  wrapId: z.number().int().positive("Choose a wrap."),
  stems: z
    .array(
      z.object({
        flowerId: z.number().int().positive(),
        qty: z.number().int().min(1).max(50),
      }),
    )
    .min(1, "Add at least one flower.")
    .max(20, "This bouquet can have at most 20 stems."),
});

export const requestStatusSchema = z.object({
  status: z.enum(["accepted", "declined"]),
});

export const settingsUpdateSchema = z
  .object({
    shopName: z.string().trim().min(2, "Add a shop name.").max(60),
    arrangingFeePaise: z.number().int().min(0).max(1_000_000),
    minStems: z.number().int().min(1).max(20),
    maxStems: z.number().int().min(1, "Use 1 or more stems.").max(20, "A bouquet can have at most 20 stems."),
  })
  .refine((value) => value.minStems <= value.maxStems, {
    message: "The minimum stems cannot be more than the maximum stems.",
    path: ["minStems"],
  });

const flowerFieldsSchema = z.object({
  name: z.string().trim().min(2, "Add a flower name.").max(50),
  pricePaise: z.number().int().min(0).max(1_000_000),
  stock: z.number().int().min(0).max(9999),
  imageUrl: imageRef,
  role: z.enum(FLOWER_ROLES),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const flowerCreateSchema = flowerFieldsSchema.extend({
  active: z.boolean().default(true),
});

export const flowerUpdateSchema = flowerFieldsSchema
  .partial()
  .extend({
    // Stock edits are a delta from what the florist saw. This keeps live reservations safe.
    expectedStock: z.number().int().min(0).max(9999).optional(),
  })
  .refine(
    (value) =>
      (value.stock === undefined && value.expectedStock === undefined) ||
      (value.stock !== undefined && value.expectedStock !== undefined),
    "Send the seen stock with a stock change.",
  )
  .refine((value) => Object.keys(value).length > 0, "Nothing to update.");

export const wrapUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Add a wrap name.").max(50).optional(),
    active: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Nothing to update.");

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
export type FlowerCreateInput = z.infer<typeof flowerCreateSchema>;
export type FlowerUpdateInput = z.infer<typeof flowerUpdateSchema>;
export type WrapUpdateInput = z.infer<typeof wrapUpdateSchema>;
