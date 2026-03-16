import { NextResponse } from "next/server";

import { createDbContext } from "@/lib/db/db";
import { serializeCard } from "@/lib/db/models/cards";
import { AppRouteRequest, withRoute } from "@/lib/route-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withRoute(getDeckCardsByDeckId, { isLimited: true });

async function getDeckCardsByDeckId(
  request: AppRouteRequest,
  context: RouteContext,
) {
  const db = createDbContext();
  const { id: deckId } = await context.params;
  const { searchParams } = new URL(request.url);
  const rawLimit = searchParams.get("limit");
  const rawOffset = searchParams.get("offset");

  const deck = await db.decks.findById(deckId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (deck.visibility === "private" && deck.userId !== request.userId) {
    return NextResponse.json(
      { error: "You're not authorized to view this deck" },
      { status: 403 },
    );
  }

  let limit: number | undefined;
  if (rawLimit !== null) {
    const parsedLimit = Number.parseInt(rawLimit, 10);
    if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
      return NextResponse.json(
        { error: "limit must be a positive integer" },
        { status: 400 },
      );
    }
    limit = Math.min(parsedLimit, 100);
  }

  let offset: number | undefined;
  if (rawOffset !== null) {
    const parsedOffset = Number.parseInt(rawOffset, 10);
    if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
      return NextResponse.json(
        { error: "offset must be a non-negative integer" },
        { status: 400 },
      );
    }
    offset = parsedOffset;
  }

  const [cards, cardCount] = await Promise.all([
    db.cards.list(deckId, limit, offset),
    db.cards.countByDeckId(deckId),
  ]);

  return NextResponse.json({
    data: cards.map(serializeCard),
    meta: {
      deckId,
      count: cards.length,
      total: cardCount,
      limit: limit ?? null,
      offset: offset ?? 0,
    },
  });
}
