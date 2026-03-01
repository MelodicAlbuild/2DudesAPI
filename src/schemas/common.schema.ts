import { z } from "zod/v4";

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const idParam = z.object({
  id: z.string().uuid(),
});

export const gameEnum = z.enum(["pokemon", "onepiece", "magic"]);
export const conditionEnum = z.enum(["NM", "LP", "MP", "HP", "DMG"]);
export const statusEnum = z.enum(["available", "sold", "reserved"]);
export const sortOrderEnum = z.enum(["asc", "desc"]);

export type PaginationQuery = z.infer<typeof paginationQuery>;
