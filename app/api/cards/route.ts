import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeCard } from "@/lib/db/models/cards";

type CreateCardBody = {
  deckId?: string;
  contentFront?: Prisma.InputJsonValue;
  contentBack?: Prisma.InputJsonValue;
  tags?: string[];
};

export async function GET(request: Request) {
  const db = createDbContext();
  const { searchParams } = new URL(request.url);
  const deckId = searchParams.get("deckId") ?? undefined;

  const cards = await db.cards.list(deckId);
  return NextResponse.json({
    data: cards.map(serializeCard),
  });
}

export async function POST(request: Request) {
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
