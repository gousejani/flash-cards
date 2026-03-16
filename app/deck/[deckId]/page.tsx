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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(14,116,144,0.18),transparent_35%),linear-gradient(to_bottom_right,#f6f7fb,#f8fafc)]" />
      <DeckPageContent deck={deck} />
      <div>Show deck details</div>
    </main>
  );
}
