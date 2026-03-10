"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Deck } from "@/components/deck";
import { FlashList, type FlashListItem } from "@/components/flash-list";
import { useAuth } from "@/components/providers/auth-provider";
import { ApiError, apiClient, type Deck as DeckData } from "@/lib/api-client";

type DeckPageContentProps = {
  deckId: string;
};

function getTextFromContent(content: unknown, fallback: string): string {
  if (typeof content === "string") {
    return content;
  }

  if (content && typeof content === "object") {
    const candidate = content as { answer?: unknown; description?: unknown };
    if (typeof candidate.answer === "string" && candidate.answer.trim()) {
      return candidate.answer;
    }
    if (
      typeof candidate.description === "string" &&
      candidate.description.trim()
    ) {
      return candidate.description;
    }
  }

  return fallback;
}

function mapCardsForFlashList(
  cards: Array<{
    id: string;
    contentFront: unknown;
    contentBack: unknown;
    tags: string[];
  }> | undefined,
  deckName: string,
): FlashListItem[] {
  return (cards ?? []).map((card, index) => ({
    id: card.id,
    question: getTextFromContent(card.contentFront, `Card ${index + 1} question`),
    answer: getTextFromContent(card.contentBack, `Card ${index + 1} answer`),
    deckName,
    tags: card.tags ?? [],
  }));
}

export function DeckPageContent({ deckId }: DeckPageContentProps) {
  const { user } = useAuth();
  const [deck, setDeck] = useState<DeckData | null>(null);
  const [cards, setCards] = useState<FlashListItem[]>([]);
  const [isLoadingDeck, setIsLoadingDeck] = useState(true);
  const [deckLoadError, setDeckLoadError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [frontText, setFrontText] = useState("");
  const [backText, setBackText] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isOwner = Boolean(user && deck && user.id === deck.userId);

  useEffect(() => {
    async function loadDeck() {
      setIsLoadingDeck(true);
      setDeckLoadError(null);

      try {
        const response = await apiClient.decks.getById(deckId, {
          includeCards: true,
          cardsLimit: 100,
        });

        setDeck(response.data);
        setCards(mapCardsForFlashList(response.data.cards, response.data.name));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setDeckLoadError("Deck not found.");
        } else if (error instanceof ApiError) {
          setDeckLoadError(error.message);
        } else {
          setDeckLoadError("Unable to load deck.");
        }
      } finally {
        setIsLoadingDeck(false);
      }
    }

    void loadDeck();
  }, [deckId]);

  const closeModal = () => {
    if (isSubmitting) {
      return;
    }
    setIsModalOpen(false);
  };

  const handleCreateCard = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const tags = tagInput
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      const response = await apiClient.cards.create({
        deckId,
        contentFront: { answer: frontText },
        contentBack: { answer: backText },
        tags,
      });

      const createdCard = response.data;
      setCards((currentCards) => [
        {
          id: createdCard.id,
          question: getTextFromContent(createdCard.contentFront, "Question"),
          answer: getTextFromContent(createdCard.contentBack, "Answer"),
          deckName: deck?.name ?? "Deck",
          tags: createdCard.tags ?? [],
        },
        ...currentCards,
      ]);

      setFrontText("");
      setBackText("");
      setTagInput("");
      setIsModalOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to create card.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingDeck) {
    return (
      <section className="relative w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white/90 p-8">
        <p className="text-zinc-600">Loading deck...</p>
      </section>
    );
  }

  if (!deck || deckLoadError) {
    return (
      <section className="relative w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white/90 p-8">
        <p className="text-zinc-700">{deckLoadError ?? "Unable to load deck."}</p>
        <Link
          href="/"
          className="mt-4 inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
        >
          Back to home
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="relative w-full max-w-3xl">
        <div className="mb-3 flex items-center justify-end">
          {isOwner ? (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-2xl leading-none text-white transition hover:bg-zinc-700"
              aria-label="Add card"
              title="Add card"
            >
              +
            </button>
          ) : null}
        </div>

        <Deck
          name={deck.name}
          description={deck.description}
          visibility={deck.visibility}
          tags={deck.tags}
        />

        <FlashList cards={cards} />
      </section>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 px-4">
          <section className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_28px_70px_-35px_rgba(0,0,0,0.7)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight text-zinc-900">
                Add Card
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-2 py-1 text-sm font-semibold text-zinc-500 hover:bg-zinc-100"
                aria-label="Close modal"
              >
                x
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleCreateCard}>
              <div>
                <label
                  htmlFor="card-front"
                  className="mb-1 block text-sm font-semibold text-zinc-700"
                >
                  Front (Question)
                </label>
                <textarea
                  id="card-front"
                  value={frontText}
                  onChange={(event) => setFrontText(event.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                  placeholder="What does === check in JavaScript?"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="card-back"
                  className="mb-1 block text-sm font-semibold text-zinc-700"
                >
                  Back (Answer)
                </label>
                <textarea
                  id="card-back"
                  value={backText}
                  onChange={(event) => setBackText(event.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                  placeholder="It checks both value and type."
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="card-tags"
                  className="mb-1 block text-sm font-semibold text-zinc-700"
                >
                  Tags
                </label>
                <input
                  id="card-tags"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500"
                  placeholder="javascript, operators"
                />
              </div>

              {errorMessage ? (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {errorMessage}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {isSubmitting ? "Adding..." : "Add card"}
              </button>
            </form>
          </section>
        </div>
      ) : null}
    </>
  );
}
