import { createDbContext } from "@/lib/db/db";
import { getSessionUser } from "@/lib/server/session";
import { DeckPageContent } from "../deck-page-content";
import Link from "next/link";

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


  let text = "";
  if (!deck) {
    text = "Deck not found";
  }

  if (deck && deck.visibility === 'private') {
    const user = await getSessionUser();
    if (!user || (user.id !== deck.userId)) {
      text = "Not authorized to view private deck";
    }
  }

  if (text) {
    return (
      <main className="relative min-h-screen items-center justify-center overflow-hidden px-6 py-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(14,116,144,0.18),transparent_35%),linear-gradient(to_bottom_right,#f6f7fb,#f8fafc)]" />
        <section className="relative mx-auto w-full max-w-5xl rounded-3xl border border-zinc-200 bg-white/90 p-7 md:p-10">
          <p className="text-zinc-600">{text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Explore public decks
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(14,116,144,0.18),transparent_35%),linear-gradient(to_bottom_right,#f6f7fb,#f8fafc)]" />
      <DeckPageContent deck={deck!} />
    </main>
  );
}
