import { NextResponse } from "next/server";

import { createDbContext } from "@/lib/db/db";
import {
  type DeckVisibilityFilter,
  serializeDeck,
} from "@/lib/db/models/decks";
import { AppRouteRequest, withRoute } from "@/lib/route-handler";

type RouteContext = {
  params: Promise<{ userId: string }>;
};

const ALLOWED_VISIBILITY = new Set<DeckVisibilityFilter>([
  "public",
  "private",
  "all",
]);

export const GET = withRoute(getUserDecks);

export async function getUserDecks(request: AppRouteRequest, context: RouteContext) {
  const db = createDbContext();
  const { userId } = await context.params;
  const { searchParams } = new URL(request.url);

  const rawVisibility = searchParams.get("visibility");
  const visibility = (rawVisibility ?? "all") as DeckVisibilityFilter;
  if (!ALLOWED_VISIBILITY.has(visibility)) {
    return NextResponse.json(
      { error: "visibility must be one of: public, private, all" },
      { status: 400 },
    );
  }

  const rawLimit = searchParams.get("limit");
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

  const rawOffset = searchParams.get("offset");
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

  const decks = await db.decks.listByUserId(request.userId!, {
    visibility,
    limit,
    offset,
  });

  return NextResponse.json({
    data: decks.map(serializeDeck),
  });
}
