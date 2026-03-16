"use client";
import { FlashList, FlashListItem } from "@/components/flash-list";
import React, { useCallback, useEffect, useState } from "react";
import { ApiError, apiClient } from "@/lib/api-client";
import { DeckRecord } from "@/lib/db/models/decks";
import { useAuth } from "@/components/providers/auth-provider";

type DeckCardContentProps = {
  deck: DeckRecord;
};

const DeckCardContent = ({ deck }: DeckCardContentProps) => {
  const { user } = useAuth();
  const [isOwner, setIsOwner] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [frontText, setFrontText] = useState("");
  const [backText, setBackText] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cards, setCards] = useState<FlashListItem[]>([]);

  const getDeckCards = useCallback(async (deckId: string) => {
    const { data } = await apiClient.decks.getCards(deckId, { limit: 10, offset: 0 });
    setCards(mapCardsForFlashList(data, deck.name));
  }, []);

  useEffect(() => {
    if (user && deck) setIsOwner(deck.userId === user.id);
  }, [deck, user]);

  useEffect(() => {
    if (deck?.id)
      getDeckCards(deck.id);
  }, [deck?.id])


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
        deckId: deck.id,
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
    cards:
      | Array<{
        id: string;
        contentFront: unknown;
        contentBack: unknown;
        tags: string[];
      }>
      | undefined,
    deckName: string,
  ): FlashListItem[] {
    return (cards ?? []).map((card, index) => ({
      id: card.id,
      question: getTextFromContent(
        card.contentFront,
        `Card ${index + 1} question`,
      ),
      answer: getTextFromContent(card.contentBack, `Card ${index + 1} answer`),
      deckName,
      tags: card.tags ?? [],
    }));
  }

  return (
    <>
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
      <FlashList cards={cards} />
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
};

export default DeckCardContent;
