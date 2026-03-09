import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeCard } from "@/lib/db/models/cards";
import { AppRouteRequest, withRoute } from "@/lib/route-handler";

type CreateCardBody = {
  deckId?: string;
  contentFront?: Prisma.InputJsonValue;
  contentBack?: Prisma.InputJsonValue;
  tags?: string[];
};

export const POST = withRoute(createCard);

export async function createCard(request: AppRouteRequest) {
  const db = createDbContext();
  let body: CreateCardBody;

  try {
    body = (await request.json()) as CreateCardBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.deckId || body.contentFront === undefined || body.contentBack === undefined) {
    return NextResponse.json(
      { error: "deckId, contentFront and contentBack are required" },
      { status: 400 },
    );
  }

  const deck = await db.decks.findById(body.deckId);

  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (deck.userId !== request.userId) {
    return NextResponse.json({ error: "You're not authorized to update this deck" }, { status: 403 });
  }

  const card = await db.cards.create({
    deckId: body.deckId,
    contentFront: body.contentFront,
    contentBack: body.contentBack,
    tags: body.tags ?? [],
  });

  return NextResponse.json(
    {
      data: serializeCard(card),
    },
    { status: 201 },
  );
}
