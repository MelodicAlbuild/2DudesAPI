import { z } from "zod/v4";
import { gameEnum, paginationQuery, sortOrderEnum } from "./common.schema.js";

export const cardQuerySchema = z.object({
  game: gameEnum.optional(),
  q: z.string().optional(),
  set: z.string().optional(),
  rarity: z.string().optional(),
  sort: z.enum(["name", "marketPrice", "updatedAt", "createdAt"]).default("updatedAt"),
  order: sortOrderEnum.default("desc"),
}).merge(paginationQuery);

export const createCardSchema = z.object({
  game: gameEnum,
  setCode: z.string().min(1),
  cardNumber: z.string().min(1),
  name: z.string().min(1),
  imageUrl: z.string().url().optional(),
  marketPrice: z.number().nonnegative().optional(),
  rarity: z.string().optional(),
});

export const updateCardSchema = z.object({
  name: z.string().min(1).optional(),
  imageUrl: z.string().url().nullable().optional(),
  marketPrice: z.number().nonnegative().nullable().optional(),
  rarity: z.string().nullable().optional(),
});

export const bulkUpsertCardSchema = z.object({
  cards: z.array(createCardSchema).min(1).max(500),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type CardQuery = z.infer<typeof cardQuerySchema>;
