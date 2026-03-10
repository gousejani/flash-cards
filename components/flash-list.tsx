"use client";

import { useState } from "react";

import { FlashCard } from "@/components/flash-card";

export type FlashListItem = {
  id: string;
  question: string;
  answer: string;
  deckName: string;
  tags: string[];
};

type FlashListProps = {
  cards: FlashListItem[];
};

function getRandomIndex(length: number, excludeIndex?: number): number {
  if (length <= 1) {
    return 0;
  }

  let randomIndex = Math.floor(Math.random() * length);
  while (randomIndex === excludeIndex) {
    randomIndex = Math.floor(Math.random() * length);
  }
  return randomIndex;
}

export function FlashList({ cards }: FlashListProps) {
  const [currentIndex, setCurrentIndex] = useState(() =>
    getRandomIndex(cards.length),
  );

  if (cards.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-600">
        No flash cards available.
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const showNextCard = () => {
    setCurrentIndex((previous) => getRandomIndex(cards.length, previous));
  };

  return (
    <div className="w-full">
      <FlashCard
        key={currentCard.id}
        question={currentCard.question}
        answer={currentCard.answer}
      />

      <div className="mt-5 rounded-2xl border border-zinc-200 bg-white/90 p-5 shadow-[0_15px_40px_-30px_rgba(0,0,0,0.6)]">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold tracking-wide text-white">
            {currentCard.deckName}
          </span>
          {currentCard.tags.map((tag) => (
            <span
              key={`${currentCard.id}-${tag}`}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={showNextCard}
            className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-500"
          >
            Easy
          </button>
          <button
            type="button"
            onClick={showNextCard}
            className="rounded-xl bg-amber-500 px-4 py-2 font-semibold text-white transition hover:bg-amber-400"
          >
            Medium
          </button>
          <button
            type="button"
            onClick={showNextCard}
            className="rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white transition hover:bg-rose-500"
          >
            Hard
          </button>
        </div>
      </div>
    </div>
  );
}
