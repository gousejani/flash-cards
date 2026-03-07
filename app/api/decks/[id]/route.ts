import { NextResponse } from "next/server";
import type { DeckVisibility } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeDeck } from "@/lib/db/models/decks";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateDeckBody = {
  name?: string;
  visibility?: DeckVisibility;
  description?: string;
  tags?: string[];
};

export async function GET(_request: Request, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;

  const deck = await db.decks.findById(id);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: serializeDeck(deck),
  });
}

export async function PUT(request: Request, context: RouteContext) {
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

  const deck = await db.decks.update(id, {
    name: body.name,
    visibility: body.visibility,
    description: body.description,
    tags: body.tags,
  });

  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: serializeDeck(deck),
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;

  const deleted = await db.decks.softDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
  });
}
