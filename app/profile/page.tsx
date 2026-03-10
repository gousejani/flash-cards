"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { ApiError, apiClient } from "@/lib/api-client";

type UserDeck = {
  id: string;
  name: string;
  description: string;
  visibility: "public" | "private";
  tags: string[];
  cardCount?: number;
};

function DeckSection({
  title,
  decks,
}: {
  title: string;
  decks: UserDeck[];
}) {
  return (
    <section className="mt-8">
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
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              {deck.cardCount ?? "-"} cards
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

            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                  deck.visibility === "public"
                    ? "bg-sky-100 text-sky-700"
                    : "bg-zinc-200 text-zinc-700"
                }`}
              >
                {deck.visibility}
              </span>
              <Link
                href={`/deck/${deck.id}`}
                className="text-sm font-semibold text-zinc-900 underline underline-offset-4"
              >
                Open deck
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [createdDecks, setCreatedDecks] = useState<UserDeck[]>([]);
  const [isDecksLoading, setIsDecksLoading] = useState(true);
  const [decksError, setDecksError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deckName, setDeckName] = useState("");
  const [deckDescription, setDeckDescription] = useState("");
  const [deckVisibility, setDeckVisibility] = useState<"public" | "private">("private");
  const [deckTags, setDeckTags] = useState("");
  const [isCreatingDeck, setIsCreatingDeck] = useState(false);
  const [createDeckError, setCreateDeckError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/signin");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    async function loadUserDecks() {
      if (!user) {
        return;
      }

      setIsDecksLoading(true);
      setDecksError(null);

      try {
        const response = await apiClient.users.getDecks(user.id, {
          visibility: "all",
        });

        setCreatedDecks(
          response.data.map((deck) => ({
            id: deck.id,
            name: deck.name,
            description: deck.description,
            visibility: deck.visibility,
            tags: deck.tags,
          })),
        );
      } catch (error) {
        if (error instanceof ApiError) {
          setDecksError(error.message);
        } else {
          setDecksError("Unable to load decks.");
        }
      } finally {
        setIsDecksLoading(false);
      }
    }

    if (!isLoading && isAuthenticated && user) {
      void loadUserDecks();
    }
  }, [isAuthenticated, isLoading, user]);

  if (isLoading || isDecksLoading) {
    return (
      <main className="relative min-h-screen overflow-hidden px-6 py-10 md:py-16">
        <section className="relative mx-auto w-full max-w-5xl rounded-3xl border border-zinc-200 bg-white/90 p-7 md:p-10">
          <p className="text-zinc-600">Loading profile...</p>
        </section>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const publicDecks = createdDecks.filter((deck) => deck.visibility === "public");
  const privateDecks = createdDecks.filter((deck) => deck.visibility === "private");

  const openCreateModal = () => {
    setCreateDeckError(null);
    setIsModalOpen(true);
  };

  const closeCreateModal = () => {
    if (isCreatingDeck) {
      return;
    }
    setIsModalOpen(false);
  };

  const handleCreateDeck = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateDeckError(null);
    setIsCreatingDeck(true);

    try {
      const parsedTags = deckTags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      const response = await apiClient.decks.create({
        name: deckName,
        description: deckDescription,
        visibility: deckVisibility,
        tags: parsedTags,
        userId: user.id,
      });

      setCreatedDecks((currentDecks) => [
        {
          id: response.data.id,
          name: response.data.name,
          description: response.data.description,
          visibility: response.data.visibility,
          tags: response.data.tags,
        },
        ...currentDecks,
      ]);

      setDeckName("");
      setDeckDescription("");
      setDeckVisibility("private");
      setDeckTags("");
      setIsModalOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setCreateDeckError(error.message);
      } else {
        setCreateDeckError("Unable to create deck.");
      }
    } finally {
      setIsCreatingDeck(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-10 md:py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(16,185,129,0.20),transparent_35%),radial-gradient(circle_at_95%_0%,rgba(14,116,144,0.17),transparent_35%),linear-gradient(to_bottom,#f8fafc,#eef2ff)]" />

      <section className="relative mx-auto w-full max-w-5xl">
        <div className="rounded-3xl border border-zinc-200 bg-white/90 p-7 shadow-[0_25px_70px_-40px_rgba(0,0,0,0.65)] md:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                My Profile
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-zinc-900 md:text-4xl">
                {user.firstName} {user.lastName}
              </h1>
              <p className="mt-1 text-zinc-600">@{user.username}</p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-2xl leading-none text-white transition hover:bg-zinc-700"
              aria-label="Add deck"
              title="Add deck"
            >
              +
            </button>
          </div>

          {decksError ? (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {decksError}
            </p>
          ) : null}

          <DeckSection title="Public Decks" decks={publicDecks} />
          <DeckSection title="Private Decks" decks={privateDecks} />
        </div>
      </section>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 px-4">
          <section className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_28px_70px_-35px_rgba(0,0,0,0.7)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight text-zinc-900">
                Create Deck
              </h2>
              <button
                type="button"
                onClick={closeCreateModal}
                className="rounded-lg px-2 py-1 text-sm font-semibold text-zinc-500 hover:bg-zinc-100"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleCreateDeck}>
              <div>
                <label
                  htmlFor="deck-name"
                  className="mb-1 block text-sm font-semibold text-zinc-700"
                >
                  Deck name
                </label>
                <input
                  id="deck-name"
                  value={deckName}
                  onChange={(event) => setDeckName(event.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                  placeholder="JavaScript Interview"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="deck-description"
                  className="mb-1 block text-sm font-semibold text-zinc-700"
                >
                  Description
                </label>
                <textarea
                  id="deck-description"
                  value={deckDescription}
                  onChange={(event) => setDeckDescription(event.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                  placeholder="What this deck helps you practice"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="deck-visibility"
                    className="mb-1 block text-sm font-semibold text-zinc-700"
                  >
                    Visibility
                  </label>
                  <select
                    id="deck-visibility"
                    value={deckVisibility}
                    onChange={(event) =>
                      setDeckVisibility(event.target.value as "public" | "private")
                    }
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition focus:border-emerald-500"
                  >
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="deck-tags"
                    className="mb-1 block text-sm font-semibold text-zinc-700"
                  >
                    Tags
                  </label>
                  <input
                    id="deck-tags"
                    value={deckTags}
                    onChange={(event) => setDeckTags(event.target.value)}
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                    placeholder="javascript, basics"
                  />
                </div>
              </div>

              {createDeckError ? (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {createDeckError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isCreatingDeck}
                className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {isCreatingDeck ? "Creating..." : "Create deck"}
              </button>
            </form>
          </section>
        </div>
      ) : null}
    </main>
  );
}
