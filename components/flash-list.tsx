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
        card={currentCard}
      />

      <div className="mt-5 rounded-2xl border border-zinc-200 bg-white/90 p-5 shadow-[0_15px_40px_-30px_rgba(0,0,0,0.6)]">
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={showNextCard}
            className="rounded-xl bg-zinc-900 px-4 py-2 font-semibold text-white transition hover:bg-emerald-500"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
