import { NextResponse } from "next/server";
import type { DeckVisibility } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeDeck } from "@/lib/db/models/decks";

type CreateDeckBody = {
  name?: string;
  visibility?: DeckVisibility;
  userId?: string;
  description?: string;
  tags?: string[];
};

export async function GET() {
  const db = createDbContext();
  const decks = await db.decks.list();
  return NextResponse.json({
    data: decks.map(serializeDeck),
  });
}

export async function POST(request: Request) {
  const db = createDbContext();
  let body: CreateDeckBody;

  try {
    body = (await request.json()) as CreateDeckBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.name || !body.visibility || !body.userId || !body.description) {
    return NextResponse.json(
      { error: "name, visibility, userId and description are required" },
      { status: 400 },
    );
  }

  if (body.visibility !== "public" && body.visibility !== "private") {
    return NextResponse.json(
      { error: "visibility must be one of: public, private" },
      { status: 400 },
    );
  }

  const deck = await db.decks.create({
    name: body.name,
    visibility: body.visibility,
    userId: body.userId,
    description: body.description,
    tags: body.tags ?? [],
  });

  return NextResponse.json(
    {
      data: serializeDeck(deck),
    },
    { status: 201 },
  );
}
