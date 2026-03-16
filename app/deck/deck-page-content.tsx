import { Deck } from "@/components/deck";
import DeckCardContent from "./deck-card-content";
import { DeckRecord } from "@/lib/db/models/decks";

type DeckPageContentProps = {
  deck: DeckRecord
};


export function DeckPageContent({ deck }: DeckPageContentProps) {
  // if (isLoadingDeck) {
  //   return (
  //     <section className="relative w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white/90 p-8">
  //       <p className="text-zinc-600">Loading deck...</p>
  //     </section>
  //   );
  // }

  // if (!deck || deckLoadError) {
  //   return (
  //     <section className="relative w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white/90 p-8">
  //       <p className="text-zinc-700">{deckLoadError ?? "Unable to load deck."}</p>
  //       <Link
  //         href="/"
  //         className="mt-4 inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
  //       >
  //         Back to home
  //       </Link>
  //     </section>
  //   );
  // }

  return (
    <>
      <section className="relative w-full max-w-3xl">
        <Deck
          name={deck.name}
          description={deck.description}
          visibility={deck.visibility}
          tags={deck.tags}
        />

        <DeckCardContent deck={deck} />
      </section>
    </>
  );
}
