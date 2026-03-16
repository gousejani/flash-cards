import Link from "next/link";
import DeckSection from "@/components/deck-section";
import { createDbContext } from "@/lib/db/db";
import { getSessionUser } from "@/lib/server/session";

async function getPublicFeatureDecks() {
  const db = createDbContext();
  const decks = await db.decks.getPublicDecks();
  return decks;
}
export default async function Home() {
  const user = await getSessionUser();
  const buttonText = user ? "Go to Profile" : "Sign in to create decks";
  const buttonUrl = user ? "/profile" : "/signin";
  const featuredDecks = await getPublicFeatureDecks();
  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-10 md:py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(15,118,110,0.22),transparent_35%),radial-gradient(circle_at_90%_5%,rgba(6,182,212,0.20),transparent_35%),linear-gradient(165deg,#f8fafc_10%,#ecfeff_55%,#eef2ff_100%)]" />

      <section className="relative mx-auto w-full max-w-5xl">
        <div className="rounded-3xl border border-zinc-200 bg-white/85 p-7 shadow-[0_25px_70px_-40px_rgba(0,0,0,0.65)] md:p-10">
          <p className="mb-3 text-xs font-bold tracking-[0.22em] text-zinc-500 uppercase">
            About This App
          </p>
          <h1 className="mb-5 text-4xl font-black tracking-tight text-zinc-900 md:text-6xl">
            Learn Faster With Flash Cards
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-zinc-700 md:text-lg">
            Flash flash helps you learn new languages, remember syntax, and
            retain concepts from tech and beyond. You can practice with public
            decks instantly, then sign in to create your own private decks.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#public-decks"
              className="inline-flex rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Explore public decks
            </Link>

            <Link
              href={buttonUrl}
              className="inline-flex rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              {buttonText}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-zinc-200 bg-white/85 p-5">
            <h2 className="mb-2 text-lg font-bold text-zinc-900">Use Cases</h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Languages, Linux commands, JavaScript basics, interview prep, and
              any concept that benefits from repetition.
            </p>
          </article>
          <article className="rounded-2xl border border-zinc-200 bg-white/85 p-5">
            <h2 className="mb-2 text-lg font-bold text-zinc-900">Public + Private</h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Browse public decks without an account. Sign in to create private
              decks or publish decks to share with others.
            </p>
          </article>
          <article className="rounded-2xl border border-zinc-200 bg-white/85 p-5">
            <h2 className="mb-2 text-lg font-bold text-zinc-900">Practice Flow</h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Flip cards, rate difficulty, and keep going. Short rounds make it
              easier to stay consistent.
            </p>
          </article>
        </div>
        <section id="public-decks">
          <DeckSection title="Explore Public Decks" decks={featuredDecks} />
        </section>
      </section>
    </main>
  );
}
