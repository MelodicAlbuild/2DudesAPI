import type { FetchedCard } from "../types/index.js";
import { env } from "../config/env.js";

const API_BASE = "https://api.pokemontcg.io/v2";

interface PokemonTcgCard {
  id: string;
  name: string;
  number: string;
  set: { id: string; name: string; ptcgoCode?: string };
  images: { small: string; large: string };
  rarity?: string;
  tcgplayer?: {
    prices?: Record<string, { market?: number; mid?: number }>;
  };
  cardmarket?: {
    prices?: { averageSellPrice?: number; trendPrice?: number };
  };
}

function extractPrice(card: PokemonTcgCard): number | null {
  if (card.tcgplayer?.prices) {
    const priceTypes = Object.values(card.tcgplayer.prices);
    for (const p of priceTypes) {
      if (p.market) return p.market;
      if (p.mid) return p.mid;
    }
  }
  if (card.cardmarket?.prices) {
    return (
      card.cardmarket.prices.trendPrice ??
      card.cardmarket.prices.averageSellPrice ??
      null
    );
  }
  return null;
}

export async function fetchPokemonCard(
  setCode: string,
  cardNumber: string
): Promise<FetchedCard | null> {
  const headers: Record<string, string> = {};
  if (env.POKEMON_TCG_API_KEY) {
    headers["X-Api-Key"] = env.POKEMON_TCG_API_KEY;
  }

  const query = `set.id:${setCode} number:${cardNumber}`;
  const res = await fetch(
    `${API_BASE}/cards?q=${encodeURIComponent(query)}&pageSize=1`,
    { headers }
  );

  if (!res.ok) return null;

  const data = (await res.json()) as { data: PokemonTcgCard[] };
  if (!data.data?.length) return null;

  const card = data.data[0];
  return {
    game: "pokemon",
    setCode,
    cardNumber: card.number,
    name: card.name,
    imageUrl: card.images.large ?? card.images.small,
    marketPrice: extractPrice(card),
    rarity: card.rarity ?? null,
  };
}
