import type { FetchedCard } from "../types/index.js";

const API_BASE = "https://optcgapi.com/api";

interface OptcgCard {
  card_name: string;
  card_set_id: string;
  card_image?: string;
  rarity?: string;
  market_price?: number;
}

export async function fetchOnePieceCard(
  setCode: string,
  cardNumber: string
): Promise<FetchedCard | null> {
  const cardId = `${setCode}-${cardNumber}`;

  try {
    const res = await fetch(
      `${API_BASE}/sets/card/${encodeURIComponent(cardId)}/`
    );

    if (!res.ok) return null;

    const cards: OptcgCard[] = await res.json();
    if (!cards.length) return null;

    const card = cards[0];
    return {
      game: "onepiece",
      setCode,
      cardNumber,
      name: card.card_name,
      imageUrl: card.card_image ?? null,
      marketPrice: card.market_price ?? null,
      rarity: card.rarity ?? null,
    };
  } catch {
    return null;
  }
}
