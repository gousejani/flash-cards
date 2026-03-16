import { createDbContext } from "@/lib/db/db";
import { getSessionUser } from "@/lib/server/session";
import { DeckPageContent } from "../deck-page-content";

type DeckDetailsPageProps = {
  params: Promise<{ deckId: string }>;
};

const db = createDbContext();

async function getDeckDetails(deckId: string) {
  const deck = await db.decks.findById(deckId);

  return deck;
}

export default async function DeckDetailsPage({ params }: DeckDetailsPageProps) {
  const { deckId } = await params;
  const deck = await getDeckDetails(deckId);

  if (!deck) {
    return <div>no deck found</div>;
  }

  if (deck.visibility === 'private') { // && deck.userId !== loggedInUser?.userId
    const user = await getSessionUser();
    if (!user || (user.id !== deck.userId)) {
      return <div>not authorized to view private deck</div>
    }
  }

  return (
    <main className="relative flex min-h-screen items-center bg-gray-200 justify-center overflow-hidden px-6 py-16">
      <DeckPageContent deck={deck} />
    </main>
  );
}
