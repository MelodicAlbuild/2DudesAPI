import { z } from "zod/v4";
import { conditionEnum, gameEnum, paginationQuery, statusEnum } from "./common.schema.js";

export const inventoryQuerySchema = z.object({
  status: statusEnum.optional(),
  game: gameEnum.optional(),
  location: z.string().optional(),
  locationId: z.string().uuid().optional(),
  condition: conditionEnum.optional(),
  isFoil: z.coerce.boolean().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  q: z.string().optional(),
}).merge(paginationQuery);

export const createInventorySchema = z.object({
  cardId: z.string().uuid(),
  condition: conditionEnum.default("NM"),
  isFoil: z.boolean().default(false),
  listedPrice: z.number().positive(),
  location: z.string().optional(),
  locationId: z.string().uuid().optional(),
});

export const updateInventorySchema = z.object({
  condition: conditionEnum.optional(),
  isFoil: z.boolean().optional(),
  listedPrice: z.number().positive().optional(),
  status: statusEnum.optional(),
  location: z.string().optional(),
  locationId: z.string().uuid().nullable().optional(),
});

export const bulkCreateInventorySchema = z.object({
  items: z.array(createInventorySchema).min(1).max(500),
});

export const bulkUpdateInventorySchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(500),
  data: z.object({
    listedPrice: z.number().positive().optional(),
    status: statusEnum.optional(),
    location: z.string().optional(),
    locationId: z.string().uuid().nullable().optional(),
  }),
});

export type CreateInventoryInput = z.infer<typeof createInventorySchema>;
export type UpdateInventoryInput = z.infer<typeof updateInventorySchema>;
export type InventoryQuery = z.infer<typeof inventoryQuerySchema>;
