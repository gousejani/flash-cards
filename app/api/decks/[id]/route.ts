import { NextResponse } from "next/server";
import type { DeckVisibility } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeDeck } from "@/lib/db/models/decks";
import { serializeCard } from "@/lib/db/models/cards";
import { AppRouteRequest, withRoute } from "@/lib/route-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateDeckBody = {
  name?: string;
  visibility?: DeckVisibility;
  description?: string;
  tags?: string[];
};

export const GET = withRoute(getDeckById, { isLimited: true });
export const PUT = withRoute(updateDeck);
export const DELETE = withRoute(deleteDeck);

async function getDeckById(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const includeCards = searchParams.get("includeCards") === "true";
  const rawCardsLimit = searchParams.get("cardsLimit");
  const rawCardsOffset = searchParams.get("cardsOffset");

  const deck = await db.decks.findById(id);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (deck.visibility === "private" && deck.userId !== request.userId) {
    return NextResponse.json({ error: "You're not authorized to view this deck" }, { status: 403 });
  }

  const cardCount = await db.cards.countByDeckId(id);

  if (!includeCards) {
    return NextResponse.json({
      data: {
        ...serializeDeck(deck),
        cardCount,
      },
    });
  }

  let cardsLimit: number | undefined;
  if (rawCardsLimit !== null) {
    const parsedCardsLimit = Number.parseInt(rawCardsLimit, 10);
    if (!Number.isInteger(parsedCardsLimit) || parsedCardsLimit <= 0) {
      return NextResponse.json(
        { error: "cardsLimit must be a positive integer" },
        { status: 400 },
      );
    }
    cardsLimit = Math.min(parsedCardsLimit, 100);
  }

  let cardsOffset: number | undefined;
  if (rawCardsOffset !== null) {
    const parsedCardsOffset = Number.parseInt(rawCardsOffset, 10);
    if (Number.isNaN(parsedCardsOffset) || parsedCardsOffset < 0) {
      return NextResponse.json(
        { error: "cardsOffset must be a non-negative integer" },
        { status: 400 },
      );
    }
    cardsOffset = parsedCardsOffset;
  }

  const cards = await db.cards.list(id, cardsLimit, cardsOffset);

  return NextResponse.json({
    data: {
      ...serializeDeck(deck),
      cardCount,
      cards: cards.map(serializeCard),
    },
  });
}

export async function updateDeck(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;
  let body: UpdateDeckBody;

  try {
    body = (await request.json()) as UpdateDeckBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (body.visibility && body.visibility !== "public" && body.visibility !== "private") {
    return NextResponse.json(
      { error: "visibility must be one of: public, private" },
      { status: 400 },
    );
  }
  const deck = await db.decks.findById(id);

  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (deck.userId !== request.userId) {
    return NextResponse.json({ error: "You're not authorized to update this deck" }, { status: 403 });
  }

  const updatedDeck = await db.decks.update(id, {
    name: body.name,
    visibility: body.visibility,
    description: body.description,
    tags: body.tags,
  });

  return NextResponse.json({
    data: serializeDeck(updatedDeck!),
  });
}

export async function deleteDeck(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;

  const deck = await db.decks.findById(id);

  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (deck.userId !== request.userId) {
    return NextResponse.json({ error: "You're not authorized to delete this deck" }, { status: 403 });
  }

  await db.decks.softDelete(id);

  return NextResponse.json({
    success: true,
  });
}
