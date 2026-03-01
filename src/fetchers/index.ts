import type { FetchedCard, Game } from "../types/index.js";
import { fetchPokemonCard } from "./pokemon.js";
import { fetchOnePieceCard } from "./onepiece.js";
import { fetchMagicCard } from "./magic.js";

export async function fetchCard(
  game: Game,
  setCode: string,
  cardNumber: string
): Promise<FetchedCard | null> {
  switch (game) {
    case "pokemon":
      return fetchPokemonCard(setCode, cardNumber);
    case "onepiece":
      return fetchOnePieceCard(setCode, cardNumber);
    case "magic":
      return fetchMagicCard(setCode, cardNumber);
    default:
      return null;
  }
}
