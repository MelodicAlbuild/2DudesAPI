import { z } from "zod/v4";
import { paginationQuery } from "./common.schema.js";

export const saleQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  channel: z.string().optional(),
  today: z.coerce.boolean().optional(),
}).merge(paginationQuery);

export const createSaleSchema = z.object({
  inventoryId: z.string().uuid(),
  soldPrice: z.number().positive(),
  channel: z.string().optional(),
});

export const bulkSaleSchema = z.object({
  sales: z.array(createSaleSchema).min(1).max(100),
});

export const saleSummaryQuery = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  groupBy: z.enum(["day", "game", "channel"]).default("day"),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type SaleQuery = z.infer<typeof saleQuerySchema>;
