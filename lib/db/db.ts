import { getCardRepository, type CardRepository } from "@/lib/db/models/cards";
import { getDeckRepository, type DeckRepository } from "@/lib/db/models/decks";
import { getUserRepository, type UserRepository } from "@/lib/db/models/users";

export type DbContext = {
  users: UserRepository;
  decks: DeckRepository;
  cards: CardRepository;
};

export function createDbContext(): DbContext {
  return {
    users: getUserRepository(),
    decks: getDeckRepository(),
    cards: getCardRepository(),
  };
}
