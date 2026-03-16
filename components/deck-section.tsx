import Link from "next/link";

type UserDeck = {
  id: string;
  name: string;
  description: string;
  visibility: "public" | "private";
  tags: string[];
  cardCount?: number;
};

export default function DeckSection({
  title,
  decks,
}: {
  title: string;
  decks: UserDeck[];
}) {
  return (
    <section className="mt-4">
      <h2 className="mb-4 text-2xl font-black tracking-tight text-zinc-900">
        {title}
      </h2>
      {decks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 p-6 text-sm text-zinc-600">
          No {title.toLowerCase()} available.
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {decks.map((deck) => (
          <article
            key={deck.id}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_15px_45px_-35px_rgba(0,0,0,0.7)]"
          >
            {deck.cardCount !== undefined ?
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                {deck.cardCount ?? "-"} cards
              </p>
              :
              null
            }
            <div className="flex justify-between items-start">
              <h3 className="mb-2 text-xl font-bold text-zinc-900">{deck.name}</h3>
              <Link
                href={`/deck/${deck.id}`}
                className="text-sm font-semibold text-zinc-900 underline underline-offset-4"
              >
                Open deck
              </Link>
            </div>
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
          </article>
        ))}
      </div>
    </section>
  );
}