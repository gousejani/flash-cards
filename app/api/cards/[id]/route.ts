import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

import { createDbContext } from "@/lib/db/db";
import { serializeCard } from "@/lib/db/models/cards";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateCardBody = {
  contentFront?: Prisma.InputJsonValue;
  contentBack?: Prisma.InputJsonValue;
  tags?: string[];
};

export async function GET(_request: Request, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;
  const card = await db.cards.findById(id);

  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: serializeCard(card),
  });
}

export async function PUT(request: Request, context: RouteContext) {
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

  const card = await db.cards.update(id, {
    contentFront: body.contentFront,
    contentBack: body.contentBack,
    tags: body.tags,
  });

  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: serializeCard(card),
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const db = createDbContext();
  const { id } = await context.params;
  const deleted = await db.cards.softDelete(id);

  if (!deleted) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
  });
}
