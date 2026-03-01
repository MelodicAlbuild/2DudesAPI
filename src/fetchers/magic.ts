import type { FetchedCard } from "../types/index.js";

const API_BASE = "https://api.scryfall.com";

interface ScryfallCard {
  name: string;
  collector_number: string;
  set: string;
  image_uris?: { normal: string; large: string; small: string };
  card_faces?: { image_uris?: { normal: string; large: string } }[];
  rarity?: string;
  prices?: { usd?: string; usd_foil?: string };
}

export async function fetchMagicCard(
  setCode: string,
  cardNumber: string
): Promise<FetchedCard | null> {
  try {
    const res = await fetch(
      `${API_BASE}/cards/${encodeURIComponent(setCode.toLowerCase())}/${encodeURIComponent(cardNumber)}`
    );

    if (!res.ok) return null;

    const card = (await res.json()) as ScryfallCard;
    const imageUrl =
      card.image_uris?.large ??
      card.image_uris?.normal ??
      card.card_faces?.[0]?.image_uris?.large ??
      card.card_faces?.[0]?.image_uris?.normal ??
      null;

    const price = card.prices?.usd ? parseFloat(card.prices.usd) : null;

    return {
      game: "magic",
      setCode: card.set.toUpperCase(),
      cardNumber: card.collector_number,
      name: card.name,
      imageUrl,
      marketPrice: price,
      rarity: card.rarity ?? null,
    };
  } catch {
    return null;
  }
}
