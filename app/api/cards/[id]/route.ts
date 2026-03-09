import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeCard } from "@/lib/db/models/cards";
import { type AppRouteRequest, withRoute } from "@/lib/route-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateCardBody = {
  contentFront?: Prisma.InputJsonValue;
  contentBack?: Prisma.InputJsonValue;
  tags?: string[];
};

export const PUT = withRoute(updateCard);
export const DELETE = withRoute(deleteCard);

export async function updateCard(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;
  let body: UpdateCardBody;

  try {
    body = (await request.json()) as UpdateCardBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const existingCard = await db.cards.findByIdWithDeck(id);
  if (!existingCard) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  if (!existingCard.deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (existingCard.deck.userId !== request.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const card = await db.cards.update(id, {
    contentFront: body.contentFront,
    contentBack: body.contentBack,
    tags: body.tags,
  });

  return NextResponse.json({
    data: serializeCard(card!),
  });
}

export async function deleteCard(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;

  const existingCard = await db.cards.findByIdWithDeck(id);
  if (!existingCard) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  if (!existingCard.deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  if (existingCard.deck.userId !== request.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.cards.softDelete(id);

  return NextResponse.json({
    success: true,
  });
}
