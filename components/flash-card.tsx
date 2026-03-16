"use client";

import { useState } from "react";
import { FlashListItem } from "./flash-list";

type FlashCardProps = {
  card: FlashListItem
};

export function FlashCard({ card }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setIsFlipped((current) => !current)}
      className="relative h-80 w-full cursor-pointer rounded-3xl text-left [perspective:1400px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
      aria-pressed={isFlipped}
      aria-label="Flip flash card"
    >
      <div
        className={`relative h-full w-full rounded-3xl transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""
          }`}
      >
        <div className="absolute inset-0 rounded-3xl border border-zinc-200/80 bg-white/95 p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.45)] [backface-visibility:hidden]">
          <div className="flex justify-between items-start">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
              Question
            </p>
            <div>
              {card.tags.map((tag) => (
                <span
                  key={`${card.id}-${tag}`}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <p className="text-2xl leading-snug font-semibold whitespace-pre-line text-zinc-900">
            {card.question}
          </p>
          <p className="mt-8 text-sm text-zinc-500">Tap to reveal answer</p>
        </div>

        <div className="absolute inset-0 rounded-3xl border border-emerald-200 bg-emerald-50 p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.45)] [transform:rotateY(180deg)] [backface-visibility:hidden]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
            Answer
          </p>
          <p className="text-2xl leading-snug font-semibold whitespace-pre-line text-emerald-900">
            {card.answer}
          </p>
          <p className="mt-8 text-sm text-emerald-700">Tap again to flip back</p>
        </div>
      </div>
    </button>
  );
}
