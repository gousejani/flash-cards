import Link from "next/link";

type PublicDeck = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  cardCount: number;
};

type PublicDeckGridProps = {
  decks: PublicDeck[];
};

export function PublicDeckGrid({ decks }: PublicDeckGridProps) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Public Decks
          </p>
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 md:text-3xl">
            Start Practicing Right Away
          </h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {decks.map((deck) => (
          <article
            key={deck.id}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_18px_45px_-35px_rgba(0,0,0,0.65)]"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
              {deck.cardCount} cards
            </p>
            <h3 className="mb-2 text-xl font-bold text-zinc-900">{deck.name}</h3>
            <p className="mb-4 text-sm leading-relaxed text-zinc-600">
              {deck.description}
            </p>

            <div className="mb-4 flex flex-wrap gap-2">
              {deck.tags.map((tag) => (
                <span
                  key={`${deck.id}-${tag}`}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                >
                  {tag}
                </span>
              ))}
            </div>

            <Link
              href={`/deck/${deck.id}`}
              className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              View public deck
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
