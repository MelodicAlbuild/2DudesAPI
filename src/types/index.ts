import type { Card, Inventory, Sale } from "../generated/prisma/client.js";

export type Game = "pokemon" | "onepiece" | "magic";

export type Condition = "NM" | "LP" | "MP" | "HP" | "DMG";

export type InventoryStatus = "available" | "sold" | "reserved";

export interface CardWithInventory extends Card {
  inventory: Inventory[];
}

export interface InventoryWithCard extends Inventory {
  card: Card;
}

export interface InventoryWithCardAndSales extends Inventory {
  card: Card;
  sales: Sale[];
}

export interface FetchedCard {
  game: Game;
  setCode: string;
  cardNumber: string;
  name: string;
  imageUrl: string | null;
  marketPrice: number | null;
  rarity: string | null;
}

export interface ApiResponse<T = unknown> {
  data: T;
  meta: {
    requestId: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
  meta: {
    requestId: string;
  };
}
